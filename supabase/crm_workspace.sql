-- Workspace CRM: one private JSON document per authenticated Supabase user.
-- Run this once in Supabase Dashboard -> SQL Editor -> New query.

create table if not exists public.crm_workspace (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.crm_workspace enable row level security;

grant select, insert, update, delete on public.crm_workspace to authenticated;

drop policy if exists "Users can read their own CRM workspace" on public.crm_workspace;
create policy "Users can read their own CRM workspace"
  on public.crm_workspace for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own CRM workspace" on public.crm_workspace;
create policy "Users can create their own CRM workspace"
  on public.crm_workspace for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own CRM workspace" on public.crm_workspace;
create policy "Users can update their own CRM workspace"
  on public.crm_workspace for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own CRM workspace" on public.crm_workspace;
create policy "Users can delete their own CRM workspace"
  on public.crm_workspace for delete
  to authenticated
  using (auth.uid() = user_id);

-- Enable Postgres Changes for live updates across signed-in devices.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'crm_workspace'
     ) then
    alter publication supabase_realtime add table public.crm_workspace;
  end if;
end $$;
