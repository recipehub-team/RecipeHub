-- Apply to an existing RecipeHub Supabase project to align its schema and RLS
-- policies with the frontend.
alter table public.recipes
  add column if not exists tags text[] not null default '{}';

create table if not exists public.ratings (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  unique (recipe_id, user_id)
);

alter table public.ratings enable row level security;

drop policy if exists "admin delete comments" on public.comments;
create policy "admin delete comments" on public.comments
  for delete using (public.is_admin());

drop policy if exists "read ratings" on public.ratings;
create policy "read ratings" on public.ratings
  for select using (true);

drop policy if exists "add own rating" on public.ratings;
create policy "add own rating" on public.ratings
  for insert with check (auth.uid() = user_id);

drop policy if exists "edit own rating" on public.ratings;
create policy "edit own rating" on public.ratings
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "remove own rating" on public.ratings;
create policy "remove own rating" on public.ratings
  for delete using (auth.uid() = user_id);
