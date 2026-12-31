-- Run once in Supabase > SQL Editor.
-- Lets an admin (and only an admin) see every member, including email.
create or replace function public.admin_list_users()
returns table (
  id uuid, email text, full_name text, username text, bio text,
  favorite_cuisine text, role text, avatar_url text,
  joined timestamptz, last_login timestamptz,
  recipes bigint, comments bigint, likes bigint, ratings bigint
)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  return query
    select p.id, u.email::text, p.full_name, p.username, p.bio,
           p.favorite_cuisine, p.role, p.avatar_url,
           p.created_at, u.last_sign_in_at,
           (select count(*) from public.recipes r  where r.user_id = p.id),
           (select count(*) from public.comments c where c.user_id = p.id),
           (select count(*) from public.likes l    where l.user_id = p.id),
           (select count(*) from public.ratings t  where t.user_id = p.id)
    from public.profiles p
    join auth.users u on u.id = p.id
    order by p.created_at desc;
end $$;

revoke execute on function public.admin_list_users() from public, anon;
grant execute on function public.admin_list_users() to authenticated;

-- Lets an admin delete a member. Their recipes, comments, likes and ratings go too.
create or replace function public.admin_delete_user(target uuid)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  if exists (select 1 from public.profiles where id = target and role = 'admin') then
    raise exception 'An admin account cannot be deleted here' using errcode = '42501';
  end if;
  delete from auth.users where id = target;
  if not found then
    raise exception 'Member not found';
  end if;
end $$;

revoke execute on function public.admin_delete_user(uuid) from public, anon;
grant execute on function public.admin_delete_user(uuid) to authenticated;

-- Make yourself admin: change the email, then run this line.
-- update public.profiles set role = 'admin'
--  where id = (select id from auth.users where email = 'your-email@example.com');
