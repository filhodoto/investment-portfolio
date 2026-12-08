-- =============================================================================
-- Estate agents: a reference directory, mirroring `lawyers`
-- =============================================================================
-- Additive migration: `user_id` and RLS follow the same shape as the other
-- tables, so the frontend only ever sees rows it owns.
-- =============================================================================

create table public.estate_agents (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (length(trim(name)) > 0),
  contact     text,
  country     text,
  website     text,
  office      text,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.estate_agents is 'Estate agents that can be associated with investments.';
comment on column public.estate_agents.contact is 'Free-form contact details: email, phone or a contact person.';

create index estate_agents_user_id_idx  on public.estate_agents (user_id);
create index estate_agents_name_idx     on public.estate_agents (user_id, name);
create index estate_agents_country_idx  on public.estate_agents (user_id, country);
create index estate_agents_office_idx   on public.estate_agents (user_id, office);

create trigger estate_agents_set_updated_at
  before update on public.estate_agents
  for each row execute function public.set_updated_at();

alter table public.estate_agents enable row level security;

create policy "estate_agents_select_own" on public.estate_agents
  for select to authenticated using (auth.uid() = user_id);

create policy "estate_agents_insert_own" on public.estate_agents
  for insert to authenticated with check (auth.uid() = user_id);

create policy "estate_agents_update_own" on public.estate_agents
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "estate_agents_delete_own" on public.estate_agents
  for delete to authenticated using (auth.uid() = user_id);

revoke all on public.estate_agents from anon;
grant select, insert, update, delete on public.estate_agents to authenticated;
grant all on public.estate_agents to service_role;

-- -----------------------------------------------------------------------------
-- Link investments to an estate agent (optional, like `lawyer_id`).
-- -----------------------------------------------------------------------------
alter table public.investments
  add column estate_agent_id uuid references public.estate_agents (id) on delete set null;

comment on column public.investments.estate_agent_id is 'Estate agent handling this deal, if any.';

create index investments_estate_agent_id_idx on public.investments (estate_agent_id);

-- The original policies only guarded `lawyer_id`; recreate them so a user can
-- also only link an estate agent they own.
drop policy "investments_insert_own" on public.investments;
drop policy "investments_update_own" on public.investments;

create policy "investments_insert_own" on public.investments
  for insert to authenticated
  with check (
    auth.uid() = user_id
    and (
      lawyer_id is null
      or exists (
        select 1 from public.lawyers l
        where l.id = investments.lawyer_id and l.user_id = auth.uid()
      )
    )
    and (
      estate_agent_id is null
      or exists (
        select 1 from public.estate_agents ea
        where ea.id = investments.estate_agent_id and ea.user_id = auth.uid()
      )
    )
  );

create policy "investments_update_own" on public.investments
  for update to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and (
      lawyer_id is null
      or exists (
        select 1 from public.lawyers l
        where l.id = investments.lawyer_id and l.user_id = auth.uid()
      )
    )
    and (
      estate_agent_id is null
      or exists (
        select 1 from public.estate_agents ea
        where ea.id = investments.estate_agent_id and ea.user_id = auth.uid()
      )
    )
  );

-- -----------------------------------------------------------------------------
-- Seed: copy the lawyer with contact vaia58@hotmail.co.uk into the directory.
-- Idempotent so re-running the migration never duplicates the row.
-- -----------------------------------------------------------------------------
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
