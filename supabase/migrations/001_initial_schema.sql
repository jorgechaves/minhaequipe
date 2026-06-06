create extension if not exists pgcrypto;
create extension if not exists citext;

create type app_role as enum ('administrator', 'coordinator', 'observer', 'collaborator');
create type profile_status as enum ('invited', 'active', 'blocked', 'expired');
create type campaign_status as enum ('draft', 'active', 'archived');

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status campaign_status not null default 'active',
  default_radius_meters integer not null default 200 check (default_radius_meters > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  full_name text not null,
  email citext not null,
  cpf text not null,
  role app_role not null,
  status profile_status not null default 'invited',
  access_expires_at timestamptz,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_cpf_digits check (cpf ~ '^[0-9]{11}$'),
  constraint profiles_email_per_campaign unique (campaign_id, email),
  constraint profiles_cpf_per_campaign unique (campaign_id, cpf)
);

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campaign_id, name)
);

create table public.team_memberships (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique (team_id, profile_id),
  constraint team_membership_roles check (role in ('coordinator', 'collaborator'))
);

create table public.locations (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  name text not null,
  address text not null,
  latitude numeric(10, 7) not null,
  longitude numeric(10, 7) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.team_locations (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (team_id, location_id)
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  email citext not null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'accepted', 'expired', 'revoked')),
  expires_at timestamptz not null,
  sent_at timestamptz,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete restrict,
  location_id uuid not null references public.locations(id) on delete restrict,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  checked_in_at timestamptz not null default now(),
  checked_out_at timestamptz,
  checkin_latitude numeric(10, 7) not null,
  checkin_longitude numeric(10, 7) not null,
  checkin_accuracy_meters integer,
  checkin_distance_meters integer not null,
  checkin_photo_path text not null,
  checkout_latitude numeric(10, 7),
  checkout_longitude numeric(10, 7),
  checkout_accuracy_meters integer,
  checkout_distance_meters integer,
  checkout_photo_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint checkout_complete check (
    checked_out_at is null
    or (
      checkout_latitude is not null
      and checkout_longitude is not null
      and checkout_distance_meters is not null
      and checkout_photo_path is not null
    )
  )
);

create unique index attendance_one_open_per_profile
  on public.attendance_records(profile_id)
  where checked_out_at is null;

create or replace function public.current_profile()
returns public.profiles
language sql
security definer
set search_path = public
stable
as $$
  select p from public.profiles p where p.id = auth.uid()
$$;

create or replace function public.current_role()
returns app_role
language sql
security definer
set search_path = public
stable
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_admin_for(campaign uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and campaign_id = campaign
      and role = 'administrator'
      and status = 'active'
  )
$$;

create or replace function public.is_observer_for(campaign uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and campaign_id = campaign
      and role = 'observer'
      and status = 'active'
  )
$$;

create or replace function public.is_coordinator_for_team(team uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.team_memberships tm
    join public.profiles p on p.id = tm.profile_id
    where tm.team_id = team
      and tm.profile_id = auth.uid()
      and tm.role = 'coordinator'
      and p.status = 'active'
  )
$$;

create or replace function public.is_member_of_team(team uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.team_memberships tm
    join public.profiles p on p.id = tm.profile_id
    where tm.team_id = team
      and tm.profile_id = auth.uid()
      and p.status = 'active'
  )
$$;

alter table public.campaigns enable row level security;
alter table public.profiles enable row level security;
alter table public.teams enable row level security;
alter table public.team_memberships enable row level security;
alter table public.locations enable row level security;
alter table public.team_locations enable row level security;
alter table public.invitations enable row level security;
alter table public.attendance_records enable row level security;

create policy campaigns_select_access on public.campaigns
  for select using (public.is_admin_for(id) or public.is_observer_for(id) or exists (
    select 1 from public.team_memberships tm where tm.campaign_id = campaigns.id and tm.profile_id = auth.uid()
  ));

create policy campaigns_admin_write on public.campaigns
  for all using (public.is_admin_for(id)) with check (public.is_admin_for(id));

create policy profiles_select_access on public.profiles
  for select using (
    id = auth.uid()
    or public.is_admin_for(campaign_id)
    or public.is_observer_for(campaign_id)
    or exists (
      select 1 from public.team_memberships mine
      join public.team_memberships target on target.team_id = mine.team_id
      where mine.profile_id = auth.uid()
        and mine.role = 'coordinator'
        and target.profile_id = profiles.id
    )
  );

create policy profiles_admin_write on public.profiles
  for all using (public.is_admin_for(campaign_id)) with check (public.is_admin_for(campaign_id));

create policy teams_select_access on public.teams
  for select using (
    public.is_admin_for(campaign_id)
    or public.is_observer_for(campaign_id)
    or public.is_member_of_team(id)
  );

create policy teams_admin_write on public.teams
  for all using (public.is_admin_for(campaign_id)) with check (public.is_admin_for(campaign_id));

create policy memberships_select_access on public.team_memberships
  for select using (
    public.is_admin_for(campaign_id)
    or public.is_observer_for(campaign_id)
    or public.is_member_of_team(team_id)
  );

create policy memberships_admin_write on public.team_memberships
  for all using (public.is_admin_for(campaign_id)) with check (public.is_admin_for(campaign_id));

create policy locations_select_access on public.locations
  for select using (
    public.is_admin_for(campaign_id)
    or public.is_observer_for(campaign_id)
    or exists (
      select 1 from public.team_locations tl
      where tl.location_id = locations.id and public.is_member_of_team(tl.team_id)
    )
  );

create policy locations_admin_write on public.locations
  for all using (public.is_admin_for(campaign_id)) with check (public.is_admin_for(campaign_id));

create policy team_locations_select_access on public.team_locations
  for select using (
    public.is_admin_for(campaign_id)
    or public.is_observer_for(campaign_id)
    or public.is_member_of_team(team_id)
  );

create policy team_locations_admin_write on public.team_locations
  for all using (public.is_admin_for(campaign_id)) with check (public.is_admin_for(campaign_id));

create policy invitations_admin_access on public.invitations
  for all using (public.is_admin_for(campaign_id)) with check (public.is_admin_for(campaign_id));

create policy attendance_select_access on public.attendance_records
  for select using (
    profile_id = auth.uid()
    or public.is_admin_for(campaign_id)
    or public.is_observer_for(campaign_id)
    or public.is_coordinator_for_team(team_id)
  );

create policy attendance_collaborator_insert on public.attendance_records
  for insert with check (
    profile_id = auth.uid()
    and public.is_member_of_team(team_id)
    and exists (
      select 1 from public.team_locations tl
      where tl.team_id = attendance_records.team_id
        and tl.location_id = attendance_records.location_id
    )
  );

create policy attendance_collaborator_checkout on public.attendance_records
  for update using (profile_id = auth.uid() and checked_out_at is null)
  with check (profile_id = auth.uid());

insert into storage.buckets (id, name, public)
values ('checkin-photos', 'checkin-photos', false)
on conflict (id) do update set public = false;

create policy checkin_photos_authenticated_upload on storage.objects
  for insert to authenticated
  with check (bucket_id = 'checkin-photos');

create policy checkin_photos_authorized_read on storage.objects
  for select to authenticated
  using (
    bucket_id = 'checkin-photos'
    and exists (
      select 1 from public.attendance_records ar
      where (ar.checkin_photo_path = storage.objects.name or ar.checkout_photo_path = storage.objects.name)
        and (
          ar.profile_id = auth.uid()
          or public.is_admin_for(ar.campaign_id)
          or public.is_coordinator_for_team(ar.team_id)
        )
    )
  );
