create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  full_name text not null,
  email text,
  birth_year int,
  location text,
  product_type text not null default 'album',
  status text not null default 'received',
  created_at timestamptz not null default now()
);

alter table submissions enable row level security;
drop policy if exists "submissions_v1_read" on submissions;
create policy "submissions_v1_read" on submissions for select using (true);
drop policy if exists "submissions_v1_write" on submissions;
create policy "submissions_v1_write" on submissions for all using (true) with check (true);

create table if not exists photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  submission_id uuid references submissions(id) on delete cascade,
  storage_url text not null,
  caption text,
  decade text,
  created_at timestamptz not null default now()
);

alter table photos enable row level security;
drop policy if exists "photos_v1_read" on photos;
create policy "photos_v1_read" on photos for select using (true);
drop policy if exists "photos_v1_write" on photos;
create policy "photos_v1_write" on photos for all using (true) with check (true);

create table if not exists memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  submission_id uuid references submissions(id) on delete cascade,
  prompt text not null,
  response text not null,
  created_at timestamptz not null default now()
);

alter table memories enable row level security;
drop policy if exists "memories_v1_read" on memories;
create policy "memories_v1_read" on memories for select using (true);
drop policy if exists "memories_v1_write" on memories;
create policy "memories_v1_write" on memories for all using (true) with check (true);

create table if not exists ai_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  submission_id uuid references submissions(id) on delete cascade,
  field_name text not null,
  generated_value text not null,
  source text not null default 'openai/gpt-4o',
  confidence numeric,
  review_status text not null default 'unreviewed',
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table ai_drafts enable row level security;
drop policy if exists "ai_drafts_v1_read" on ai_drafts;
create policy "ai_drafts_v1_read" on ai_drafts for select using (true);
drop policy if exists "ai_drafts_v1_write" on ai_drafts;
create policy "ai_drafts_v1_write" on ai_drafts for all using (true) with check (true);

create table if not exists status_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  submission_id uuid references submissions(id) on delete cascade,
  old_status text,
  new_status text not null,
  changed_by text,
  created_at timestamptz not null default now()
);

alter table status_logs enable row level security;
drop policy if exists "status_logs_v1_read" on status_logs;
create policy "status_logs_v1_read" on status_logs for select using (true);
drop policy if exists "status_logs_v1_write" on status_logs;
create policy "status_logs_v1_write" on status_logs for all using (true) with check (true);

insert into submissions (id, full_name, email, birth_year, location, product_type, status) values
  ('a1000000-0000-0000-0000-000000000001', 'Eleanor Voss', 'eleanor@example.com', 1942, 'Portland, OR', 'album', 'in_progress'),
  ('a1000000-0000-0000-0000-000000000002', 'James & Ruth Calloway', 'jcalloway@example.com', 1955, 'Austin, TX', 'video', 'received'),
  ('a1000000-0000-0000-0000-000000000003', 'Margaret "Peggy" Chen', 'peggychen@example.com', 1938, 'San Francisco, CA', 'album', 'ready');

insert into memories (submission_id, prompt, response) values
  ('a1000000-0000-0000-0000-000000000001', 'What is your happiest childhood memory?', 'Summers at my grandmother''s farm in Vermont — the smell of fresh bread and the sound of the creek behind the barn.'),
  ('a1000000-0000-0000-0000-000000000001', 'Describe the moment you felt most proud.', 'Walking across the stage to receive my nursing degree at 34, with my three kids cheering in the front row.'),
  ('a1000000-0000-0000-0000-000000000002', 'How did you two meet?', 'A rainy Tuesday at a diner in 1977. I spilled coffee on his newspaper and he asked if he could share my table.'),
  ('a1000000-0000-0000-0000-000000000003', 'What do you want future generations to know about you?', 'That I crossed an ocean alone at 22 with one suitcase and built something real — not just for me, but for every one who came after.');

insert into ai_drafts (submission_id, field_name, generated_value, source, confidence, review_status) values
  ('a1000000-0000-0000-0000-000000000001', 'album_title', 'A Life of Quiet Courage: The Eleanor Voss Story', 'openai/gpt-4o', 0.87, 'approved'),
  ('a1000000-0000-0000-0000-000000000003', 'album_title', 'One Suitcase, One Ocean: Peggy Chen''s Legacy', 'openai/gpt-4o', 0.91, 'unreviewed');

insert into status_logs (submission_id, old_status, new_status, changed_by) values
  ('a1000000-0000-0000-0000-000000000001', 'received', 'in_progress', 'builder'),
  ('a1000000-0000-0000-0000-000000000003', 'received', 'in_progress', 'builder'),
  ('a1000000-0000-0000-0000-000000000003', 'in_progress', 'ready', 'builder');

insert into storage.buckets (id, name, public)
values ('legacy-photos', 'legacy-photos', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "legacy_photos_v1_read" on storage.objects;
create policy "legacy_photos_v1_read" on storage.objects
  for select using (bucket_id = 'legacy-photos');

drop policy if exists "legacy_photos_v1_write" on storage.objects;
create policy "legacy_photos_v1_write" on storage.objects
  for all using (bucket_id = 'legacy-photos') with check (bucket_id = 'legacy-photos');
