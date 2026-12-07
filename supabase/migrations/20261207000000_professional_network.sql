create table public.professional_memberships (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  room text not null check (room in ('psychology','psychiatry','counselling','social-work','nursing','addictions')),
  primary key (user_id, room)
);
create table public.professional_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  room text not null check (room in ('psychology','psychiatry','counselling','social-work','nursing','addictions')),
  body text not null check (length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index professional_messages_room_time on public.professional_messages (room, created_at desc);
create table public.professional_training (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (length(btrim(title)) between 1 and 160),
  provider text not null check (length(btrim(provider)) between 1 and 160),
  status text not null check (status in ('Planned','In progress','Completed'))
);
alter table public.professional_memberships enable row level security;
alter table public.professional_messages enable row level security;
alter table public.professional_training enable row level security;
revoke all on public.professional_memberships, public.professional_messages, public.professional_training from anon, authenticated;
grant select, insert(room), delete on public.professional_memberships to authenticated;
grant select, insert(room, body) on public.professional_messages to authenticated;
grant select, insert(title, provider, status), update(status), delete on public.professional_training to authenticated;
create policy membership_owner on public.professional_memberships for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy training_owner on public.professional_training for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy messages_read on public.professional_messages for select to authenticated using (
  (select auth.jwt()->'app_metadata'->'verified_professional') = 'true'::jsonb
  and exists (select 1 from public.professional_memberships m where m.room = professional_messages.room and m.user_id = (select auth.uid()))
);
create policy messages_send on public.professional_messages for insert to authenticated with check (
  user_id = (select auth.uid())
  and (select auth.jwt()->'app_metadata'->'verified_professional') = 'true'::jsonb
  and exists (select 1 from public.professional_memberships m where m.room = professional_messages.room and m.user_id = (select auth.uid()))
);
alter publication supabase_realtime add table public.professional_messages;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('professional-certificates', 'professional-certificates', false, 5242880, array['application/pdf']);
create policy certificate_owner on storage.objects for all to authenticated
  using (bucket_id = 'professional-certificates' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'professional-certificates' and (storage.foldername(name))[1] = (select auth.uid())::text);
