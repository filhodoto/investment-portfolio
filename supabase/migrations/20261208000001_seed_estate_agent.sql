-- =============================================================================
-- Seed: copy the existing lawyer with contact vaia58@hotmail.co.uk into the
-- new estate agents directory. Kept separate from the table migration because
-- that migration was already applied before the email was confirmed.
-- Idempotent, so it is safe on both existing and fresh databases.
-- =============================================================================

insert into public.estate_agents (user_id, name, contact, country, website, office, notes)
select
  l.user_id,
  l.name,
  coalesce(l.email, l.phone),
  l.country,
  null,
  l.office,
  l.notes
from public.lawyers l
where lower(coalesce(l.email, '')) like 'vaia58@hotmail.%'
  and not exists (
    select 1
    from public.estate_agents ea
    where ea.user_id = l.user_id
      and ea.name = l.name
      and ea.contact is not distinct from coalesce(l.email, l.phone)
  );
