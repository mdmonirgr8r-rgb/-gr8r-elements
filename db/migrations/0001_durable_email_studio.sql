-- Files can live in S3 or Vercel Blob. Then `bytes` is empty and `key` says where the file is.
alter table email_assets alter column bytes drop not null;
alter table email_assets add column if not exists store text not null default 'db' check (store in ('db','s3','blob'));
alter table email_assets add column if not exists key text;
alter table email_assets add column if not exists url text;
alter table email_assets add column if not exists folder text not null default '';
alter table email_assets add column if not exists alt text not null default '';
alter table email_assets add column if not exists collection text not null default '';
alter table email_assets add constraint email_assets_has_file check (bytes is not null or key is not null);
-- A deleted email waits in the trash before it is gone.
alter table email_designs add column if not exists deleted_at timestamptz;
create index if not exists email_designs_trash on email_designs (deleted_at) where deleted_at is not null;
-- A collection exists on its own now, and can carry a brand kit.
create table email_collections (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references users on delete cascade, name text not null, brand_id uuid references email_brands on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (user_id, name)
);
insert into email_collections (user_id, name) select distinct user_id, collection from email_designs where collection <> '' on conflict do nothing;
-- Saved blocks that stay linked to the emails they are used in.
alter table email_blocks add column if not exists rev int not null default 1;
alter table email_blocks add column if not exists updated_at timestamptz not null default now();
-- Test emails sent by Gr8r itself, one row for each message. The daily limit counts these rows, so it holds on every server instance.
create table email_tests (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references users on delete cascade, design_id uuid references email_designs on delete set null, address text not null, subject text not null,
  provider text not null, message_id text, status text not null default 'queued' check (status in ('queued','delivered','bounced','failed')), reason text not null default '', created_at timestamptz not null default now(), checked_at timestamptz
);
create index email_tests_user on email_tests (user_id, created_at desc);
