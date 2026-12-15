-- Keep the bot Edge Function (and its DB connection) warm: a cold start adds >1 s to a member's next tap.
-- GET on the bot URL returns "ok" and runs `select 1`; no secrets involved.
select cron.schedule('jl-warm', '* * * * *', $$select net.http_get(
  url := replace((select decrypted_secret from vault.decrypted_secrets where name = 'cron_url'), '/cron', '/bot'), timeout_milliseconds := 5000)$$);
