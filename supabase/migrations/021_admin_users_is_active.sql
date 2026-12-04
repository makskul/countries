alter table admin_users
  add column if not exists is_active boolean not null default true;

create index if not exists idx_admin_users_active on admin_users (is_active) where is_active = true;