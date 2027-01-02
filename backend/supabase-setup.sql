-- RecipeHub database setup. Run once in Supabase > SQL Editor on a new project.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique,
  full_name text,
  avatar_url text,
  avatar_path text,
  cover_url text,
  cover_path text,
  bio text,
  favorite_cuisine text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  title text not null check (char_length(title) >= 3),
  description text not null,
  category text,
  difficulty text,
  prep_time int not null default 0,
  cook_time int not null default 0,
  servings int not null default 1,
  ingredients text[] not null default '{}',
  instructions text[] not null default '{}',
  image_url text,
  image_path text,
  status text not null default 'published' check (status in ('published','draft')),
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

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
  parent_id uuid references public.comments on delete cascade,
  content text not null check (char_length(content) between 1 and 1000),
  created_at timestamptz not null default now()
);

create table public.ratings (
  recipe_id uuid not null references public.recipes on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  stars int not null check (stars between 1 and 5),
  primary key (recipe_id, user_id)
);

-- Make a profile automatically when someone registers
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

-- Permissions (users cannot change their own role or feature their own recipe)
revoke all on public.profiles, public.recipes, public.likes, public.comments, public.ratings from anon, authenticated;
grant select on public.profiles, public.recipes, public.likes, public.comments, public.ratings to anon, authenticated;
grant update (username, full_name, avatar_url, avatar_path, bio, favorite_cuisine) on public.profiles to authenticated;
grant insert (user_id, title, description, category, difficulty, prep_time, cook_time, servings, ingredients, instructions, image_url, image_path, status),
      update (title, description, category, difficulty, prep_time, cook_time, servings, ingredients, instructions, image_url, image_path, status),
      delete on public.recipes to authenticated;
grant insert, delete on public.likes, public.comments to authenticated;
grant insert, update on public.ratings to authenticated;

alter table public.profiles enable row level security;
alter table public.recipes  enable row level security;
alter table public.likes    enable row level security;
alter table public.comments enable row level security;
alter table public.ratings  enable row level security;

create policy "read profiles" on public.profiles for select using (true);
create policy "edit own profile" on public.profiles for update using (id = auth.uid());

create policy "read recipes" on public.recipes for select
  using (status = 'published' or user_id = auth.uid() or public.is_admin());
create policy "add own recipe" on public.recipes for insert with check (user_id = auth.uid());
create policy "edit own recipe" on public.recipes for update using (user_id = auth.uid() or public.is_admin());
create policy "delete own recipe" on public.recipes for delete using (user_id = auth.uid() or public.is_admin());

create policy "read likes" on public.likes for select using (true);
create policy "add own like" on public.likes for insert
  with check (user_id = auth.uid() and exists (select 1 from public.recipes r where r.id = recipe_id));
create policy "remove own like" on public.likes for delete using (user_id = auth.uid());

create policy "read comments" on public.comments for select
  using (exists (select 1 from public.recipes r where r.id = recipe_id));
create policy "add own comment" on public.comments for insert
  with check (user_id = auth.uid() and exists (select 1 from public.recipes r where r.id = recipe_id));
create policy "delete own comment" on public.comments for delete using (user_id = auth.uid() or public.is_admin());

create policy "read ratings" on public.ratings for select using (true);
create policy "add own rating" on public.ratings for insert
  with check (user_id = auth.uid() and exists
    (select 1 from public.recipes r where r.id = recipe_id and r.user_id <> auth.uid()));
create policy "change own rating" on public.ratings for update using (user_id = auth.uid());

-- Numbers on the home page
create function public.get_public_site_stats() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'total_recipes', (select count(*) from public.recipes where status = 'published'),
    'total_users', (select count(*) from public.profiles),
    'total_comments', (select count(*) from public.comments c join public.recipes r on r.id = c.recipe_id where r.status = 'published'))
$$;

-- Search by ingredient, for example "chicken"
create function public.search_by_ingredient(term text) returns setof public.recipes
language sql stable set search_path = '' as $$
  select * from public.recipes r
  where r.status = 'published'
    and exists (select 1 from unnest(r.ingredients) i where strpos(lower(i), lower(term)) > 0)
$$;

-- Photo storage
insert into storage.buckets (id, name, public) values ('recipe-images','recipe-images',true), ('avatars','avatars',true);
create policy "upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id in ('recipe-images','avatars') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "see own files" on storage.objects for select to authenticated
  using ((storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own files" on storage.objects for delete to authenticated
  using ((storage.foldername(name))[1] = auth.uid()::text);

-- Cover-photo migration for existing projects.
alter table public.profiles
  add column if not exists cover_url text,
  add column if not exists cover_path text;
grant update (cover_url, cover_path) on public.profiles to authenticated;

-- Threaded comment replies migration for existing projects.
alter table public.comments
  add column if not exists parent_id uuid references public.comments on delete cascade;

-- Direct chat messages between users and cooks.
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles on delete cascade,
  receiver_id uuid not null references public.profiles on delete cascade,
  recipe_id uuid references public.recipes on delete set null,
  content text not null check (char_length(content) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists messages_pair_created_idx
  on public.messages (sender_id, receiver_id, created_at desc);

revoke all on public.messages from anon, authenticated;
grant select, delete on public.messages to authenticated;
grant insert (sender_id, receiver_id, recipe_id, content) on public.messages to authenticated;

alter table public.messages enable row level security;

drop policy if exists "read own messages" on public.messages;
create policy "read own messages" on public.messages for select
  using (sender_id = auth.uid() or receiver_id = auth.uid());

drop policy if exists "send own message" on public.messages;
create policy "send own message" on public.messages for insert
  with check (sender_id = auth.uid() and sender_id <> receiver_id);

drop policy if exists "delete own message" on public.messages;
create policy "delete own message" on public.messages for delete
  using (sender_id = auth.uid());
