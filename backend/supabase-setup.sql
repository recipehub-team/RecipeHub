-- Run once in Supabase: SQL Editor > New query > paste > Run
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique, full_name text, avatar_url text, avatar_path text,
  bio text, favorite_cuisine text,
  role text not null default 'user',
  created_at timestamptz not null default now()
);
create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  title text not null, description text, category text, difficulty text,
  prep_time int default 0, cook_time int default 0, servings int default 1,
  status text not null default 'published',
  ingredients text[], instructions text[], tags text[] not null default '{}',
  image_url text, image_path text,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);
-- Existing projects can apply this statement to add recipe tags.
alter table public.recipes add column if not exists tags text[] not null default '{}';
create table public.likes (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  unique (recipe_id, user_id)
);
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);
create table public.ratings (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  unique (recipe_id, user_id)
);

-- Create a profile automatically for each user
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();
insert into public.profiles (id, full_name)
select id, raw_user_meta_data->>'full_name' from auth.users;

create function public.is_admin() returns boolean
language sql security definer set search_path = '' as
$$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;

-- Security rules
alter table public.profiles enable row level security;
alter table public.recipes enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.ratings enable row level security;

create policy "read profiles" on public.profiles for select using (true);
create policy "edit own profile" on public.profiles for update using (auth.uid() = id);
-- users must not be able to make themselves admin
revoke insert, update on public.profiles from anon, authenticated;
grant update (username, full_name, avatar_url, avatar_path, bio, favorite_cuisine) on public.profiles to authenticated;

create policy "read recipes" on public.recipes for select
  using (status = 'published' or auth.uid() = user_id or public.is_admin());
create policy "add own recipe" on public.recipes for insert with check (auth.uid() = user_id);
create policy "edit own recipe" on public.recipes for update using (auth.uid() = user_id or public.is_admin());
create policy "delete own recipe" on public.recipes for delete using (auth.uid() = user_id or public.is_admin());

create policy "read likes" on public.likes for select using (true);
create policy "add own like" on public.likes for insert with check (auth.uid() = user_id);
create policy "remove own like" on public.likes for delete using (auth.uid() = user_id);
create policy "read comments" on public.comments for select using (true);
create policy "add own comment" on public.comments for insert with check (auth.uid() = user_id);
create policy "admin delete comments" on public.comments for delete using (public.is_admin());
create policy "read ratings" on public.ratings for select using (true);
create policy "add own rating" on public.ratings for insert with check (auth.uid() = user_id);
create policy "edit own rating" on public.ratings for update
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "remove own rating" on public.ratings for delete using (auth.uid() = user_id);

create function public.get_public_site_stats() returns json
language sql security definer set search_path = '' as $$
  select json_build_object(
    'total_recipes', (select count(*) from public.recipes where status = 'published'),
    'total_users', (select count(*) from public.profiles),
    'total_comments', (select count(*) from public.comments)) $$;

-- Image storage
insert into storage.buckets (id, name, public) values
  ('recipe-images', 'recipe-images', true), ('avatars', 'avatars', true);
create policy "upload own images" on storage.objects for insert to authenticated
  with check (bucket_id in ('recipe-images','avatars') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "see own images" on storage.objects for select to authenticated
  using ((storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own images" on storage.objects for delete to authenticated
  using ((storage.foldername(name))[1] = auth.uid()::text);
