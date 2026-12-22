-- Idempotent. Applied on boot and by `npm run ingest`.
create table if not exists icons (
  id text primary key, name text not null, category text not null, tags text[] not null, keywords text[] not null, description text not null,
  shape jsonb not null, anim text not null, sound text not null, version text not null, kind text not null , base text
);
alter table icons drop constraint if exists icons_kind_check;
create index if not exists icons_category on icons (category);
create table if not exists meta (key text primary key, value text not null);
create table if not exists users (
  id uuid primary key default gen_random_uuid(), email text not null unique, name text not null, pass text not null,
  plan text not null default 'free' check (plan in ('free','pro')), stripe_customer text unique, plan_until timestamptz, created_at timestamptz not null default now()
);
create table if not exists sessions (token_hash text primary key, user_id uuid not null references users on delete cascade, expires_at timestamptz not null);
create index if not exists sessions_user on sessions (user_id);
create table if not exists favorites (user_id uuid not null references users on delete cascade, kind text not null, item_id text not null, created_at timestamptz not null default now(), primary key (user_id, kind, item_id));
create table if not exists collections (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references users on delete cascade, name text not null, folder text not null default '',
  share_token text unique, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists collections_user on collections (user_id);
create table if not exists collection_items (collection_id uuid not null references collections on delete cascade, kind text not null, item_id text not null, position int not null, primary key (collection_id, kind, item_id));
create table if not exists events (id bigint generated always as identity primary key, user_id uuid references users on delete set null, type text not null check (type in ('view','copy','download')), kind text not null, item_id text not null, format text not null default '', created_at timestamptz not null default now());
create index if not exists events_rank on events (type, created_at);
create index if not exists events_user on events (user_id, created_at desc);
create table if not exists presets (id uuid primary key default gen_random_uuid(), user_id uuid not null references users on delete cascade, name text not null, data jsonb not null, created_at timestamptz not null default now());
create table if not exists api_keys (id uuid primary key default gen_random_uuid(), user_id uuid not null references users on delete cascade, name text not null, prefix text not null, hash text not null unique, created_at timestamptz not null default now(), last_used_at timestamptz);
create table if not exists inquiries (id uuid primary key default gen_random_uuid(), name text not null, email text not null, service text not null, budget text not null, message text not null, created_at timestamptz not null default now());
create table if not exists stripe_events (id text primary key, created_at timestamptz not null default now());
