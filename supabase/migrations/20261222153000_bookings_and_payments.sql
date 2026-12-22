-- Bookings and their payment status. Only the server (service_role) can touch these tables:
-- RLS is on with no policies, and nothing is granted to the public roles.

create table public.services (
  id text primary key,
  name_en text not null,
  name_ar text not null,
  price numeric(10,3) not null check (price > 0), -- KWD per child
  active boolean not null default true
);
insert into public.services (id, name_en, name_ar, price) values
  ('winter', 'Winter season', 'الموسم الشتوي', 45),
  ('spring', 'Spring season', 'موسم الربيع', 45),
  ('summer', 'Summer intensive', 'الموسم الصيفي المكثّف', 60);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_no text not null unique default 'LD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  attempt_key uuid not null unique, -- one per payment attempt: a double tap sends the same key
  service_id text not null references public.services(id),
  period_id text not null,
  shift_id text not null,
  group_id text not null,
  children jsonb not null check (jsonb_typeof(children) = 'array' and jsonb_array_length(children) between 1 and 6),
  parent_name text not null,
  parent_phone text not null,
  parent_email text not null,
  pay_method text not null,
  unit_price numeric(10,3) not null,
  discount_rate int not null,
  amount numeric(10,3) not null check (amount > 0),
  currency text not null default 'KWD',
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'expired', 'refunded')),
  tap_charge_id text unique,
  tap_status text,
  tap_url text,
  tap_refund_id text unique,
  needs_review text, -- set when Tap's amount does not match ours
  expires_at timestamptz not null default now() + interval '30 minutes', -- Tap's own page expires after 30 minutes
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index bookings_service_id_idx on public.bookings (service_id);
create index bookings_pending_idx on public.bookings (expires_at) where payment_status = 'pending';

-- Audit log: who changed what, and when.
create table public.payment_events (
  id bigint generated always as identity primary key,
  booking_id uuid not null references public.bookings(id),
  created_at timestamptz not null default now(),
  old_status text,
  new_status text not null,
  source text not null check (source in ('checkout', 'return', 'webhook', 'cron', 'refund', 'manual')),
  actor text not null
);
create index payment_events_booking_idx on public.payment_events (booking_id, id);

-- One row per distinct notice from Tap; repeats only raise the counter.
create table public.tap_webhooks (
  charge_id text not null,
  tap_status text not null,
  deliveries int not null default 1,
  first_received_at timestamptz not null default now(),
  last_received_at timestamptz not null default now(),
  primary key (charge_id, tap_status)
);

alter table public.services enable row level security;
alter table public.bookings enable row level security;
alter table public.payment_events enable row level security;
alter table public.tap_webhooks enable row level security;
revoke all on public.services, public.bookings, public.payment_events, public.tap_webhooks from public, anon, authenticated;
grant select, insert, update on public.services, public.bookings, public.tap_webhooks to service_role;
grant select, insert on public.payment_events to service_role;

-- A trigger, not the callers, writes the log, so no status change can skip it.
-- It also tells the open confirmation page to refresh. The topic is the booking's unguessable id.
create function public.log_payment_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.payment_status = old.payment_status then return null; end if;
  insert into public.payment_events (booking_id, old_status, new_status, source, actor)
  values (new.id, case when tg_op = 'UPDATE' then old.payment_status end, new.payment_status,
          coalesce(nullif(current_setting('app.source', true), ''), 'manual'),
          coalesce(nullif(current_setting('app.actor', true), ''), session_user));
  if tg_op = 'UPDATE' then
    perform realtime.send(jsonb_build_object('payment_status', new.payment_status), 'payment_status', 'booking:' || new.id, false);
  end if;
  return null;
end $$;
create trigger bookings_log_payment_status after insert or update on public.bookings
for each row execute function public.log_payment_status();

-- Create the booking for this attempt, or return the one it already made. The price comes from services.
create function public.start_booking(
  p_attempt_key uuid, p_service_id text, p_period_id text, p_shift_id text, p_group_id text,
  p_children jsonb, p_parent_name text, p_parent_phone text, p_parent_email text, p_pay_method text
) returns public.bookings
language plpgsql set search_path = '' as $$
declare
  v_price numeric(10,3);
  v_count int := jsonb_array_length(p_children);
  v_rate int := case when v_count >= 3 then 15 when v_count = 2 then 10 else 0 end;
  v_booking public.bookings;
begin
  select price into v_price from public.services where id = p_service_id and active;
  if not found then raise exception 'unknown service %', p_service_id; end if;
  perform set_config('app.source', 'checkout', true), set_config('app.actor', 'customer', true);
  insert into public.bookings (attempt_key, service_id, period_id, shift_id, group_id, children,
    parent_name, parent_phone, parent_email, pay_method, unit_price, discount_rate, amount)
  values (p_attempt_key, p_service_id, p_period_id, p_shift_id, p_group_id, p_children,
    p_parent_name, p_parent_phone, p_parent_email, p_pay_method, v_price, v_rate,
    v_price * v_count - round(v_price * v_count * v_rate / 100, 3))
  on conflict (attempt_key) do nothing;
  select * into v_booking from public.bookings where attempt_key = p_attempt_key;
  return v_booking;
end $$;

-- The one place that turns Tap's status into ours. Safe to call any number of times, in any order:
-- paid wins over failed and expired, and nothing here can undo paid or refunded.
create function public.apply_tap_status(
  p_charge_id text, p_booking_no text, p_tap_status text, p_amount numeric, p_currency text, p_source text, p_actor text
) returns public.bookings
language plpgsql set search_path = '' as $$
declare
  b public.bookings;
  v_new text := case
    when p_tap_status = 'CAPTURED' then 'paid'
    when p_tap_status in ('ABANDONED', 'TIMEDOUT') then 'expired'
    when p_tap_status in ('CANCELLED', 'FAILED', 'DECLINED', 'RESTRICTED', 'VOID', 'UNKNOWN') then 'failed'
  end;
begin
  if p_source = 'webhook' then
    insert into public.tap_webhooks as w (charge_id, tap_status) values (p_charge_id, p_tap_status)
    on conflict (charge_id, tap_status) do update set deliveries = w.deliveries + 1, last_received_at = now();
  end if;

  -- A quick decline can be reported before the charge id is saved: then find it by booking number.
  select * into b from public.bookings
  where tap_charge_id = p_charge_id or (tap_charge_id is null and booking_no = p_booking_no)
  for update;
  if not found then return null; end if;

  if v_new = 'paid' and (p_amount is distinct from b.amount or p_currency is distinct from b.currency) then
    update public.bookings set needs_review = format('Tap captured %s %s, expected %s %s', p_amount, p_currency, b.amount, b.currency),
      tap_charge_id = p_charge_id, tap_status = p_tap_status, updated_at = now()
    where id = b.id returning * into b;
    return b;
  end if;

  if (v_new = 'paid' and b.payment_status in ('pending', 'failed', 'expired'))
     or (v_new in ('failed', 'expired') and b.payment_status = 'pending') then
    perform set_config('app.source', p_source, true), set_config('app.actor', p_actor, true);
    update public.bookings set payment_status = v_new, tap_charge_id = p_charge_id, tap_status = p_tap_status, updated_at = now()
    where id = b.id returning * into b;
  end if;
  return b;
end $$;

-- Called by the cron edge function after Tap confirms that nobody paid.
create function public.expire_booking(p_id uuid) returns boolean
language plpgsql set search_path = '' as $$
begin
  perform set_config('app.source', 'cron', true), set_config('app.actor', 'expire-bookings', true);
  update public.bookings set payment_status = 'expired', updated_at = now()
  where id = p_id and payment_status = 'pending' and expires_at < now();
  return found;
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.start_booking, public.apply_tap_status, public.expire_booking to service_role;
