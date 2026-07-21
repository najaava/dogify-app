-- Dogify initial schema. NOT applied automatically; run via the Supabase
-- SQL editor or `supabase db push` once a project exists.
--
-- Coat first data model: coat_type mirrors breeds.json coat_types exactly.
-- breeds.json (app bundle) stays the source of truth for breed data; the
-- database stores breed_id strings, not a breeds table, so breed updates
-- ship with the app and never drift from the JSON.

create type coat_type as enum (
  'curly_wavy',
  'double',
  'long_silky',
  'short_smooth',
  'feathered',
  'wire'
);

-- How a dog's coat was determined.
create type coat_source as enum (
  'breed_default',  -- stable breed, confirmed without the quiz
  'quiz',           -- confirmed through the visual coat quiz
  'owner_override'  -- owner said the coat looks different from the breed default
);

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create table dogs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  breed_id text not null,             -- id from breeds.json
  coat_type coat_type not null,
  coat_source coat_source not null,
  age_years numeric(4, 1),
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index dogs_owner_idx on dogs (owner_id);

create table quiz_results (
  id uuid primary key default gen_random_uuid(),
  dog_id uuid not null references dogs (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  breed_id text not null,
  suggested_coat coat_type,           -- breed default shown as the suggestion
  chosen_coat coat_type not null,
  taken_at timestamptz not null default now()
);

create index quiz_results_dog_idx on quiz_results (dog_id);

create table care_plans (
  id uuid primary key default gen_random_uuid(),
  dog_id uuid not null references dogs (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  coat_type coat_type not null,
  week_start date not null,
  tasks jsonb not null default '[]',  -- [{title, cadence, done_at}]
  created_at timestamptz not null default now(),
  unique (dog_id, week_start)
);

create index care_plans_dog_idx on care_plans (dog_id);

-- Row level security: every row is owned by auth.uid().
alter table profiles enable row level security;
alter table dogs enable row level security;
alter table quiz_results enable row level security;
alter table care_plans enable row level security;

create policy "own profile" on profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

create policy "own dogs" on dogs
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "own quiz results" on quiz_results
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "own care plans" on care_plans
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- Keep updated_at fresh on dogs.
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger dogs_updated_at
  before update on dogs
  for each row execute function set_updated_at();
