create table if not exists inquiries (
  id bigint generated always as identity primary key,
  name text not null,
  company text not null default '',
  email text not null,
  phone text not null default '',
  inquiry_type text not null,
  message text not null default '',
  created_at timestamptz not null default now(),
  constraint inquiries_inquiry_type_check check (
    inquiry_type in (
      'aircraft_management',
      'maintenance_oversight',
      'acquisitions_sales',
      'crew_charter',
      'charter',
      'contract_flying',
      'other'
    )
  )
);

create index if not exists inquiries_created_at_idx on inquiries (created_at desc);

create table if not exists inquiry_rate_limits (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists inquiry_rate_limits_ip_created_idx
  on inquiry_rate_limits (ip_hash, created_at desc);
