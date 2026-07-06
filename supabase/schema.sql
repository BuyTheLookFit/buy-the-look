create table if not exists looks (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  creator_name text not null,
  title       text not null,
  description text default '',
  outfit_image_url text not null,
  products    jsonb not null default '[]',
  created_at  timestamptz default now()
);

create index if not exists looks_slug_idx on looks (slug);
