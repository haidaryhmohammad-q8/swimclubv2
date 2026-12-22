create extension if not exists pg_cron;
create extension if not exists pg_net;

-- A captured payment with the wrong amount waits for a person; it must not expire.
create or replace function public.expire_booking(p_id uuid) returns boolean
language plpgsql set search_path = '' as $$
begin
  perform set_config('app.source', 'cron', true), set_config('app.actor', 'expire-bookings', true);
  update public.bookings set payment_status = 'expired', updated_at = now()
  where id = p_id and payment_status = 'pending' and needs_review is null and expires_at < now();
  return found;
end $$;

-- Shared secret between the cron job and the edge function. Generated here, never leaves the database.
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'cron_secret', 'Lets pg_cron call expire-bookings');

create function public.check_cron_secret(p_secret text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'cron_secret' and decrypted_secret = p_secret);
$$;
revoke execute on function public.check_cron_secret from public, anon, authenticated;
grant execute on function public.check_cron_secret to service_role;

select cron.schedule('expire-bookings', '*/5 * * * *', $job$
  select net.http_post(
    url := 'https://rbkkislpscnzzabkblkm.supabase.co/functions/v1/expire-bookings',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000);
$job$);
