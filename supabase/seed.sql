-- Replace these values after creating the first Supabase Auth user.
-- The profile id must match auth.users.id for the initial Administrator.
insert into public.campaigns (id, name, status, default_radius_meters)
values ('00000000-0000-0000-0000-000000000001', 'Campanha inicial', 'active', 200)
on conflict (id) do nothing;

insert into public.profiles (
  id,
  campaign_id,
  full_name,
  email,
  cpf,
  role,
  status
) values (
  'replace-with-auth-user-id',
  '00000000-0000-0000-0000-000000000001',
  'Administrador',
  'admin@example.com',
  '00000000000',
  'administrator',
  'active'
);
