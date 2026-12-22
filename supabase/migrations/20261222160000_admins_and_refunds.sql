-- Signing up is not enough to be an admin: the user must also be listed here.
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from public, anon, authenticated;
grant select on public.admins to service_role;

alter table public.bookings
  add column tap_refund_status text, -- REQUESTED while we ask Tap, then Tap's own status
  add column refund_attempt int not null default 0,
  add column refund_requested_by text,
  add column refund_requested_at timestamptz;

-- Claim the refund before calling Tap. Pressing twice keeps the same attempt number, so Tap makes one refund.
-- Only a refund that Tap refused starts a new attempt.
create function public.start_refund(p_id uuid, p_actor text) returns public.bookings
language plpgsql set search_path = '' as $$
declare b public.bookings;
begin
  select * into b from public.bookings where id = p_id for update;
  if not found then raise exception 'booking_not_found'; end if;
  if b.payment_status <> 'paid' then raise exception 'not_refundable'; end if;
  if b.tap_refund_status is null or b.tap_refund_status in ('FAILED', 'REJECTED') then
    update public.bookings set tap_refund_status = 'REQUESTED', tap_refund_id = null, refund_attempt = b.refund_attempt + 1,
      refund_requested_by = p_actor, refund_requested_at = now(), updated_at = now()
    where id = b.id returning * into b;
  end if;
  return b;
end $$;

-- Record what Tap says about a refund. The booking becomes refunded only when Tap says REFUNDED for the full amount.
create function public.apply_refund_status(
  p_charge_id text, p_refund_id text, p_tap_status text, p_amount numeric, p_currency text, p_webhook boolean default false
) returns public.bookings
language plpgsql set search_path = '' as $$
declare b public.bookings;
begin
  if p_webhook then
    insert into public.tap_webhooks as w (charge_id, tap_status) values (p_refund_id, p_tap_status)
    on conflict (charge_id, tap_status) do update set deliveries = w.deliveries + 1, last_received_at = now();
  end if;

  select * into b from public.bookings where tap_charge_id = p_charge_id for update;
  if not found then return null; end if;
  if b.payment_status <> 'paid' or b.tap_refund_id <> p_refund_id then return b; end if; -- already settled, or news of an older attempt

  if p_tap_status = 'REFUNDED' and p_amount = b.amount and p_currency = b.currency then
    perform set_config('app.source', 'refund', true), set_config('app.actor', coalesce(b.refund_requested_by, 'tap'), true);
    update public.bookings set payment_status = 'refunded', tap_refund_id = p_refund_id, tap_refund_status = p_tap_status, updated_at = now()
    where id = b.id returning * into b;
  else
    update public.bookings set tap_refund_id = p_refund_id, tap_refund_status = p_tap_status, updated_at = now(),
      needs_review = case when p_tap_status = 'REFUNDED'
        then format('Tap refunded %s %s of %s %s', p_amount, p_currency, b.amount, b.currency) else b.needs_review end
    where id = b.id returning * into b;
  end if;
  return b;
end $$;

revoke execute on function public.start_refund, public.apply_refund_status from public, anon, authenticated;
grant execute on function public.start_refund, public.apply_refund_status to service_role;
