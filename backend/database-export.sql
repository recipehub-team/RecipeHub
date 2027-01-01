--
-- PostgreSQL database dump
--

\restrict Yv1q3AMvMuDz35gbdsSDT9HOnEzqImDmiiGCoxfgCrrn4PLOmrzF5vlz8xdqWWL

-- Dumped from database version 17.12
-- Dumped by pg_dump version 17.12 (Debian 17.12-1.pgdg13+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA public;


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS 'standard public schema';


--
-- Name: admin_delete_user(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.admin_delete_user(target uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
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


--
-- Name: admin_list_users(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.admin_list_users() RETURNS TABLE(id uuid, email text, full_name text, username text, bio text, favorite_cuisine text, role text, avatar_url text, joined timestamp with time zone, last_login timestamp with time zone, recipes bigint, comments bigint, likes bigint, ratings bigint)
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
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


--
-- Name: get_public_site_stats(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_public_site_stats() RETURNS json
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  select json_build_object(
    'total_recipes', (select count(*) from public.recipes where status = 'published'),
    'total_users', (select count(*) from public.profiles),
    'total_comments', (select count(*) from public.comments c join public.recipes r on r.id = c.recipe_id where r.status = 'published'))
$$;


--
-- Name: handle_new_user(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end $$;


--
-- Name: is_admin(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.is_admin() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: recipes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.recipes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    category text,
    difficulty text,
    prep_time integer DEFAULT 0 NOT NULL,
    cook_time integer DEFAULT 0 NOT NULL,
    servings integer DEFAULT 1 NOT NULL,
    ingredients text[] DEFAULT '{}'::text[] NOT NULL,
    instructions text[] DEFAULT '{}'::text[] NOT NULL,
    image_url text,
    image_path text,
    status text DEFAULT 'published'::text NOT NULL,
    is_featured boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT recipes_status_check CHECK ((status = ANY (ARRAY['published'::text, 'draft'::text]))),
    CONSTRAINT recipes_title_check CHECK ((char_length(title) >= 3))
);


--
-- Name: search_by_ingredient(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.search_by_ingredient(term text) RETURNS SETOF public.recipes
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $$
  select * from public.recipes r
  where r.status = 'published'
    and exists (select 1 from unnest(r.ingredients) i where strpos(lower(i), lower(term)) > 0)
$$;


--
-- Name: comments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.comments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    recipe_id uuid NOT NULL,
    user_id uuid NOT NULL,
    content text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT comments_content_check CHECK (((char_length(content) >= 1) AND (char_length(content) <= 1000)))
);


--
-- Name: likes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.likes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    recipe_id uuid NOT NULL,
    user_id uuid NOT NULL
);


--
-- Name: profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    username text,
    full_name text,
    avatar_url text,
    avatar_path text,
    bio text,
    favorite_cuisine text,
    role text DEFAULT 'user'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    cover_url text,
    cover_path text,
    CONSTRAINT profiles_role_check CHECK ((role = ANY (ARRAY['user'::text, 'admin'::text])))
);


--
-- Name: ratings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ratings (
    recipe_id uuid NOT NULL,
    user_id uuid NOT NULL,
    stars integer NOT NULL,
    CONSTRAINT ratings_stars_check CHECK (((stars >= 1) AND (stars <= 5)))
);


--
-- Data for Name: comments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.comments (id, recipe_id, user_id, content, created_at) FROM stdin;
4b09556b-9724-4c7c-a574-35eade5b4e63	13b1278f-7fe8-4f71-a669-e86039d5cb8d	27f26223-aab4-44e2-872a-886ad1a38b42	It is good and easy to follow.	2026-12-30 12:58:07.065301+00
bb08c532-9cca-4f7e-bb0d-a19294fbbf51	3d0dbf20-d599-4da6-829d-df9f3ec43777	7e56296d-d022-4f79-b815-40fde2f14a79	It is good easy to follow.	2026-12-30 13:46:00.521588+00
5cb55c1f-f316-4fa1-aa1d-fa31c6befbdc	13b1278f-7fe8-4f71-a669-e86039d5cb8d	855cc447-12b0-4c1e-abe5-c4a4c18e162f	Wow it really good and easy to follow.	2026-12-31 07:37:21.848396+00
\.


--
-- Data for Name: likes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.likes (id, recipe_id, user_id) FROM stdin;
b54f7f40-308f-4c4d-a7e4-bf100f2ca011	13b1278f-7fe8-4f71-a669-e86039d5cb8d	27f26223-aab4-44e2-872a-886ad1a38b42
bbaa07a4-f058-46bf-90cd-91dadcb9f582	69ead179-cfb7-4d66-9985-64299f86862e	27f26223-aab4-44e2-872a-886ad1a38b42
482295d7-ac6c-4df4-bd32-68908f6c2f18	69ead179-cfb7-4d66-9985-64299f86862e	7e56296d-d022-4f79-b815-40fde2f14a79
18dbc3f5-0149-49c6-b1a8-b9224a49113c	13b1278f-7fe8-4f71-a669-e86039d5cb8d	7e56296d-d022-4f79-b815-40fde2f14a79
5ee5ac06-5b91-4fb5-838f-5404d9740135	d3388deb-a5a4-4c6c-9a8c-eb6b0ce9f894	7e56296d-d022-4f79-b815-40fde2f14a79
3fd6ded9-c1bd-46d5-a2f1-58d524b84f29	3d0dbf20-d599-4da6-829d-df9f3ec43777	7e56296d-d022-4f79-b815-40fde2f14a79
01d700d1-ce6f-461a-ae66-a2987b347367	a701de06-66d1-4fef-816c-e3525cc61949	7e56296d-d022-4f79-b815-40fde2f14a79
d7b927c3-ca11-4416-a123-5c7c030db9db	13b1278f-7fe8-4f71-a669-e86039d5cb8d	e3ac876a-3a0d-426d-ba95-e52263538c18
a6fbf5ff-2c46-435b-aa81-bce675430f5b	69ead179-cfb7-4d66-9985-64299f86862e	e3ac876a-3a0d-426d-ba95-e52263538c18
32a8d99b-a847-4668-abee-93d7f7568c45	a701de06-66d1-4fef-816c-e3525cc61949	9a4a200e-9fa7-47cf-b52a-103fe8892607
293ea5b0-e104-4a21-8874-0834465636e2	a701de06-66d1-4fef-816c-e3525cc61949	27f26223-aab4-44e2-872a-886ad1a38b42
3940ec62-3733-4331-ae57-0133fb6c2070	3d0dbf20-d599-4da6-829d-df9f3ec43777	27f26223-aab4-44e2-872a-886ad1a38b42
580e78f6-643a-4097-a15e-493a7c1b3e62	b9e3bea2-ae9b-47df-a2c8-b5f9b7f4986d	3505d0e2-1b6a-4b11-b38a-7e85f3978b36
58237ae2-5ba6-4d05-a088-a5e727d01a64	a701de06-66d1-4fef-816c-e3525cc61949	3505d0e2-1b6a-4b11-b38a-7e85f3978b36
c3ab8ad2-5b43-455d-b9d6-5a5ed57ff65a	cb0d9b9c-4a76-48b1-bb60-c995055d2c58	7d66a6c2-26ab-4ca3-9209-24db09208042
060b4940-8e42-44e7-a240-3161bdbda162	b9e3bea2-ae9b-47df-a2c8-b5f9b7f4986d	855cc447-12b0-4c1e-abe5-c4a4c18e162f
cbfd3d18-9d0c-4d50-a982-77b9d8caa9e3	a701de06-66d1-4fef-816c-e3525cc61949	855cc447-12b0-4c1e-abe5-c4a4c18e162f
7adda559-abde-4f9c-b43a-babf2cc9fd15	3d0dbf20-d599-4da6-829d-df9f3ec43777	855cc447-12b0-4c1e-abe5-c4a4c18e162f
3c924c6a-70a2-403c-b195-af9e7fe44687	b9e3bea2-ae9b-47df-a2c8-b5f9b7f4986d	d83a5e70-9e20-442b-83cf-baa177f7d1e4
bdb53f19-b996-497f-82e4-89eb227bcea0	13b1278f-7fe8-4f71-a669-e86039d5cb8d	855cc447-12b0-4c1e-abe5-c4a4c18e162f
384e1a02-1ef3-4aab-a47f-84240797bfe6	7032a153-b575-443e-a145-8307268339f5	855cc447-12b0-4c1e-abe5-c4a4c18e162f
cae3071c-3c55-4437-9fb8-4bfd48ddb69e	2f8935a1-004a-4c36-b885-8abfe06be9b1	855cc447-12b0-4c1e-abe5-c4a4c18e162f
43009c21-9ad1-446d-9a89-daaae8666a0b	d24dd612-b6e4-4e02-8c49-76a2a53f874c	855cc447-12b0-4c1e-abe5-c4a4c18e162f
c620da1b-89ab-400b-9af7-9a30ec1ed509	eac38c16-7163-4adc-9bb1-90f2288dcd9b	855cc447-12b0-4c1e-abe5-c4a4c18e162f
f1b7b7eb-1d2a-40ef-ae09-f9e102bce82a	13b1278f-7fe8-4f71-a669-e86039d5cb8d	97f1ab79-c79c-4c8b-9e96-237cf028da4c
ea75cfe9-eb19-40c4-9b45-bcffe428b163	b9e3bea2-ae9b-47df-a2c8-b5f9b7f4986d	97f1ab79-c79c-4c8b-9e96-237cf028da4c
3df231df-6428-438f-bd47-f2499a745e0f	814a52d1-ef60-4fee-adb1-f03c7ba2148a	855cc447-12b0-4c1e-abe5-c4a4c18e162f
\.


--
-- Data for Name: profiles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.profiles (id, username, full_name, avatar_url, avatar_path, bio, favorite_cuisine, role, created_at, cover_url, cover_path) FROM stdin;
27f26223-aab4-44e2-872a-886ad1a38b42	chef	User	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/avatars/27f26223-aab4-44e2-872a-886ad1a38b42/1798623053701.jpg	27f26223-aab4-44e2-872a-886ad1a38b42/1798623053701.jpg			user	2026-12-30 09:27:46.444679+00	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/avatars/27f26223-aab4-44e2-872a-886ad1a38b42/1798623037728.JPG	27f26223-aab4-44e2-872a-886ad1a38b42/1798623037728.JPG
7c284885-c3fa-4190-8c30-6e22a69cbfb7	\N	QA User A	\N	\N	\N	\N	user	2026-12-30 12:30:00.579372+00	\N	\N
fe1c78e4-6207-45d2-a5c0-4c1f35b7e26d	clemant	LOEURT KANHCHANA	\N	\N	I like cooking	Khmer	user	2026-12-30 02:40:36.414883+00	\N	\N
4e0a6c29-43e5-40f9-bc49-926e928d9c51	\N	QA User B	\N	\N	\N	\N	user	2026-12-30 12:30:01.679456+00	\N	\N
174deae0-ac1a-4874-b182-2f0c9d423c56	\N	YASMIN TOYEB	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/avatars/174deae0-ac1a-4874-b182-2f0c9d423c56/1798598881559.JPG	174deae0-ac1a-4874-b182-2f0c9d423c56/1798598881559.JPG	\N	\N	user	2026-12-29 13:40:17.100752+00	\N	\N
0f48b8f2-3911-43c4-8ca2-bfddbd6966a1	leab	SOKLEAB KHUOM	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/avatars/0f48b8f2-3911-43c4-8ca2-bfddbd6966a1/1798634570889.jpg	0f48b8f2-3911-43c4-8ca2-bfddbd6966a1/1798634570889.jpg			user	2026-12-30 12:40:35.469839+00	\N	\N
58915c3b-21e3-4240-b9ce-bc46d486a3b8	giimin	YASMIN TOYEB	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/avatars/58915c3b-21e3-4240-b9ce-bc46d486a3b8/1798618647169.JPG	58915c3b-21e3-4240-b9ce-bc46d486a3b8/1798618647169.JPG			user	2026-12-30 00:27:53.697361+00	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/avatars/58915c3b-21e3-4240-b9ce-bc46d486a3b8/1798618609912.JPG	58915c3b-21e3-4240-b9ce-bc46d486a3b8/1798618609912.JPG
d83a5e70-9e20-442b-83cf-baa177f7d1e4	\N	MENGHONG LOM	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/avatars/d83a5e70-9e20-442b-83cf-baa177f7d1e4/1798635335320.jpg	d83a5e70-9e20-442b-83cf-baa177f7d1e4/1798635335320.jpg	\N	\N	user	2026-12-30 12:54:50.426654+00	\N	\N
de67cc15-0e70-4a8b-8b86-54b85cd65eb5	\N	YASMIN TOYEB	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/avatars/de67cc15-0e70-4a8b-8b86-54b85cd65eb5/1798618984139.jpg	de67cc15-0e70-4a8b-8b86-54b85cd65eb5/1798618984139.jpg	\N	\N	user	2026-12-30 08:20:01.902047+00	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/avatars/de67cc15-0e70-4a8b-8b86-54b85cd65eb5/1798618993600.jpg	de67cc15-0e70-4a8b-8b86-54b85cd65eb5/1798618993600.jpg
9a4a200e-9fa7-47cf-b52a-103fe8892607	loomaa	YASMIN TOYEB	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/avatars/9a4a200e-9fa7-47cf-b52a-103fe8892607/1798619439074.JPG	9a4a200e-9fa7-47cf-b52a-103fe8892607/1798619439074.JPG			user	2026-12-30 02:38:58.352295+00	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/avatars/9a4a200e-9fa7-47cf-b52a-103fe8892607/1798619489946.JPG	9a4a200e-9fa7-47cf-b52a-103fe8892607/1798619489946.JPG
e35b8a10-a6a3-4c15-bc55-96031edb8991	\N	QA User A	\N	\N	\N	\N	user	2026-12-30 09:24:54.105138+00	\N	\N
4dbcb035-1c74-4448-8728-59b8c2f925cd	\N	QA User B	\N	\N	\N	\N	user	2026-12-30 09:24:55.108367+00	\N	\N
7e56296d-d022-4f79-b815-40fde2f14a79	\N	giimin	\N	\N	\N	\N	user	2026-12-30 13:33:56.772269+00	\N	\N
855cc447-12b0-4c1e-abe5-c4a4c18e162f	\N	Somaly Ren	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/avatars/855cc447-12b0-4c1e-abe5-c4a4c18e162f/1798701979422.jpg	855cc447-12b0-4c1e-abe5-c4a4c18e162f/1798701979422.jpg	\N	\N	user	2026-12-31 01:30:27.166751+00	\N	\N
e3ac876a-3a0d-426d-ba95-e52263538c18	\N	King Cook	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/avatars/e3ac876a-3a0d-426d-ba95-e52263538c18/1798639355742.jpeg	e3ac876a-3a0d-426d-ba95-e52263538c18/1798639355742.jpeg	\N	\N	user	2026-12-30 14:01:14.124841+00	\N	\N
05e07732-83bb-4c62-925b-8633fa4df57a	\N	QA User A	\N	\N	\N	\N	user	2026-12-31 08:09:31.325362+00	\N	\N
524c7074-a11d-45f4-aa43-9d0ab3212cfb	\N	Kanh GG	\N	\N	\N	\N	user	2026-12-31 02:05:48.800241+00	\N	\N
0ebecebc-b722-4cad-a44f-4b378917cff6	\N	trea123	\N	\N	\N	\N	user	2026-12-31 02:31:42.956+00	\N	\N
3505d0e2-1b6a-4b11-b38a-7e85f3978b36	\N	hong	\N	\N	\N	\N	user	2026-12-31 03:16:31.91597+00	\N	\N
6d71d1fd-cba5-4234-a07c-2aa607c25d5a	\N	QA User B	\N	\N	\N	\N	user	2026-12-31 08:09:32.248976+00	\N	\N
b1661a70-c1c2-4bc6-8ace-0037aedb745c	\N	david	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/avatars/b1661a70-c1c2-4bc6-8ace-0037aedb745c/1798708601112.png	b1661a70-c1c2-4bc6-8ace-0037aedb745c/1798708601112.png	\N	\N	user	2026-12-31 02:09:47.619387+00	\N	\N
26397ac6-4739-4a68-a87d-220bc2fad15c	\N	QA User A	\N	\N	\N	\N	user	2026-12-31 09:19:04.53101+00	\N	\N
aff99eb8-a7aa-4a78-bb05-9f8e3fbbea3b	superchef	Admin	\N	\N	I like cooking and sharing.	Khmer	admin	2026-12-31 03:48:11.410943+00	\N	\N
7d66a6c2-26ab-4ca3-9209-24db09208042	\N	LOEURT KANHCHANA	\N	\N	\N	\N	user	2026-12-31 06:36:32.638505+00	\N	\N
97f1ab79-c79c-4c8b-9e96-237cf028da4c	\N	តយ៉េប យ៉ាស្មីន	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/avatars/97f1ab79-c79c-4c8b-9e96-237cf028da4c/1798712481039.jpeg	97f1ab79-c79c-4c8b-9e96-237cf028da4c/1798712481039.jpeg	\N	\N	user	2026-12-31 10:20:06.820439+00	\N	\N
\.


--
-- Data for Name: ratings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ratings (recipe_id, user_id, stars) FROM stdin;
13b1278f-7fe8-4f71-a669-e86039d5cb8d	27f26223-aab4-44e2-872a-886ad1a38b42	5
a701de06-66d1-4fef-816c-e3525cc61949	7e56296d-d022-4f79-b815-40fde2f14a79	5
3d0dbf20-d599-4da6-829d-df9f3ec43777	7e56296d-d022-4f79-b815-40fde2f14a79	5
b9e3bea2-ae9b-47df-a2c8-b5f9b7f4986d	3505d0e2-1b6a-4b11-b38a-7e85f3978b36	5
a701de06-66d1-4fef-816c-e3525cc61949	3505d0e2-1b6a-4b11-b38a-7e85f3978b36	3
13b1278f-7fe8-4f71-a669-e86039d5cb8d	855cc447-12b0-4c1e-abe5-c4a4c18e162f	5
2f8935a1-004a-4c36-b885-8abfe06be9b1	855cc447-12b0-4c1e-abe5-c4a4c18e162f	5
d3388deb-a5a4-4c6c-9a8c-eb6b0ce9f894	855cc447-12b0-4c1e-abe5-c4a4c18e162f	5
\.


--
-- Data for Name: recipes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.recipes (id, user_id, title, description, category, difficulty, prep_time, cook_time, servings, ingredients, instructions, image_url, image_path, status, is_featured, created_at) FROM stdin;
3d0dbf20-d599-4da6-829d-df9f3ec43777	d83a5e70-9e20-442b-83cf-baa177f7d1e4	Khmer Grilled Chicken	Khmer-style grilled chicken with a delicious aroma, tender meat, crispy skin, and a wonderful fragrance from traditional Cambodian spices.	Khmer	Medium	20	40	4	{"1.2 Chicken","5 cloves Garlic","3 stalks Lemongrass","3 pieces Shallots","2 tbsp Oyster Sauce","1 tbsp Soy Sauce","1 tbsp Fish Sauce","1 tbsp Honey","1 tbsp Sugar","1 tbsp Black Pepper","1 tbsp Ingredient\tQuantity Chicken (មាន់)\t1 whole (1.2 kg) Garlic (ខ្ទឹមស)\t5 cloves Lemongrass (គល់ស្លឹកគ្រៃ)\t3 stalks Shallots (ខ្ទឹមក្រហម)\t3 pieces Oyster Sauce (ទឹកប្រេងខ្យង)\t2 tbsp Soy Sauce (ទឹកស៊ីអ៊ីវ)\t2 tbsp Fish Sauce (ទឹកត្រី)\t1 tbsp Honey (ទឹកឃ្មុំ)\t1 tbsp Sugar (ស្ករ)\t1 tbsp Black Pepper (ម្រេច)\t1 tsp Cooking Oil"}	{"Prepare the Chicken: - Clean the chicken thoroughly.\n- Pat dry with paper towels.\n- Make small cuts in the chicken to help the seasoning penetrate.","Prepare the Marinade: - Pound garlic, lemongrass, shallots, and black pepper.\n- Mix with oyster sauce, soy sauce, fish sauce, honey, sugar, and cooking oil.","Marinate the Chicken: - Rub the marinade all over the chicken.\n- Make sure the seasoning gets inside the cuts.\n- Refrigerate for at least 2 hours.","Grill the Chicken: - Preheat the grill to medium heat.\n- Place the chicken on the grill.\n- Turn occasionally to cook evenly.\n- Grill until golden brown and fully cooked.","Serve the Chicken: - Remove the chicken from the grill.\n- Let it rest for 5–10 minutes.\n- Cut into pieces and serve with vegetables and Khmer dipping sauce."}	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/recipe-images/d83a5e70-9e20-442b-83cf-baa177f7d1e4/1798638242936.jpg	d83a5e70-9e20-442b-83cf-baa177f7d1e4/1798638242936.jpg	published	f	2026-12-30 13:44:05.066349+00
69ead179-cfb7-4d66-9985-64299f86862e	9a4a200e-9fa7-47cf-b52a-103fe8892607	Ngor Chrok Moan / ស្ងោរជ្រក់មាន់	A light, fragrant, and comforting Cambodian soup made with tender chicken, fresh ginger, lemongrass, lime juice, and aromatic local herbs.	Khmer	Easy	15	25	4	{"500 g Chicken thighs or drumsticks (cut into bite-sized pieces)","1.2 liters Water or light chicken broth","2 stalks Lemongrass (bruised and cut into 5 cm pieces)","30 g Fresh ginger (peeled and sliced into thin strips)","3 cloves Garlic (lightly smashed)","4 leaves Kaffir lime leaves (torn slightly)","2 tbsp Fish sauce","1 tsp Suger (palm sugar or white sugar)","tbsp Fresh lime juice (to taste)","2 stalks Green onions & cilantro (chopped)","Red bird's eye chilies (sliced, optional)"}	{"immer the Aromatic Broth: Bring the water (or broth) to a boil in a medium pot over medium-high heat. Add the bruised lemongrass, sliced ginger, smashed garlic, and kaffir lime leaves, and simmer for 5 minutes until fragrant.","Cook the Chicken: • Add the chicken pieces to the pot. Simmer gently for 12–15 minutes until the chicken is cooked through and tender, skimming off any foam on top so the broth stays clear.","Season the Soup: Stir in the fish sauce, sugar, and salt. Taste the broth and adjust the savory balance as needed.","Add Lime and Fresh Herbs: Turn off the heat. Stir in the fresh lime juice, chopped green onions, cilantro, and sliced chilies so the soup gets its signature bright, tangy flavor.","Serve Hot: Ladle into bowls and serve immediately while steaming hot."}	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/recipe-images/9a4a200e-9fa7-47cf-b52a-103fe8892607/1798624141398.jpg	9a4a200e-9fa7-47cf-b52a-103fe8892607/1798624141398.jpg	published	f	2026-12-30 09:49:04.487923+00
13b1278f-7fe8-4f71-a669-e86039d5cb8d	9a4a200e-9fa7-47cf-b52a-103fe8892607	Lemongrass Crispy Fried Chicken / មាន់បំពងគល់ស្លឹកគ្រៃ	Fragrant, golden-crispy Cambodian fried chicken marinated in fresh pounded lemongrass, garlic, kaffir lime leaves, and fish sauce, then fried until crunchy outside and juicy inside.	Khmer	Easy	25	20	4	{"800 g Bone-in chicken drumsticks, wings, or thighs, scored lightly with a knife","3 stalks Fresh lemongrass (tender white parts only)","5 cloves Garlic, peeled","2 tbsp Fish sauce (ទឹកត្រី)","1 tbsp Oyster sauce (ប្រេងខ្យង)","1 tap Palm sugar or brown sugar","0.5 tsp Black pepper (Kampot pepper if available)","0.5 tsp Turmeric powder (for a warm golden color)","0.5 cup Tapioca starch or cornstarch","2 tbsp Rice flour (for extra light crunch)","3 cup Cooking oil (for frying)"}	{"Pound the Khmer Aromatics: Using a mortar and pestle, pound the minced lemongrass, garlic, and black pepper into a fragrant coarse paste.","Marinate the Chicken: Mix the pounded paste with fish sauce, oyster sauce, palm sugar, turmeric, and sliced kaffir lime leaves. Rub all over the chicken and marinate for at least 30 minutes (or up to 4 hours in the fridge).","Coat in Crispy Flour: 3. Whisk the tapioca starch and rice flour together. Shake off large bits of lemongrass from the chicken (save them!), then coat each piece evenly in the flour mixture.","Fry Until Golden & Crunchy: 4. Heat oil in a wok or deep pan over medium-high heat (175°C / 350°F). Fry the chicken in batches for 12–15 minutes until deep golden brown and fully cooked inside.","Crisp the Lemongrass Topping: Drain the chicken on a wire rack. Toss the reserved lemongrass and kaffir lime leaves into the hot oil for 30–45 seconds until crispy, then scatter over the chicken before serving."}	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/recipe-images/9a4a200e-9fa7-47cf-b52a-103fe8892607/1798635309126.jpg	9a4a200e-9fa7-47cf-b52a-103fe8892607/1798635309126.jpg	published	f	2026-12-30 12:55:11.376608+00
d3388deb-a5a4-4c6c-9a8c-eb6b0ce9f894	fe1c78e4-6207-45d2-a5c0-4c1f35b7e26d	Prahok Ang	Prahok Ang (or Prahok Chroung) is a smoky, savory Cambodian dish made by chopping fermented fish paste (prahok) with minced pork, lemongrass, garlic, shallots, chilies, and makrut lime leaves, then grilling it over charcoal.	Khmer	Medium	15	25	4	{"150 g Boneless prahok (prahok sach) (finely chopped)","300 g Minced pork belly (finely minced)","3 stalks Lemongrass (bottom white part, thinly sliced)","4 cloves Garlic (peeled)","3 whole Shallots (peeled)","1 tbsp Galangal (peeled and finely chopped)","3 leaves Makrut lime leaves (center stem removed, thinly sliced)","2 whole Red bird's eye chilies (optional, for heat)","1 tbsp Palm sugar (grated or softened)","1 whole Egg (beaten, to bind the mixture)","2 sheets Banana leaves (washed and softened over heat (for wrapping))"}	{"Pound the Khmer Aromatics: Combine the sliced lemongrass, garlic, shallots, galangal, and bird's eye chilies in a mortar and pestle. Pound into a fragrant, coarse paste.","Mix Prahok and Pork: Transfer the pounded spice paste to a bowl. Add the finely chopped prahok, minced pork belly, palm sugar, sliced makrut lime leaves, and beaten egg. Mix thoroughly until sticky and well combined.","Wrap or Press onto Board: Spoon the mixture onto softened banana leaves and fold into tight parcels secured with toothpicks (Prahok Ang), or press it into a flat layer directly onto a clean wooden chopping board (Prahok Chroung).","Grill Over Charcoal: Grill the banana leaf parcels over medium charcoal heat for 7–8 minutes per side until fragrant and cooked through. If using a wooden board, prop it upside down over the coals until the surface is lightly charred and sizzling."}	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/recipe-images/fe1c78e4-6207-45d2-a5c0-4c1f35b7e26d/1798637525778.jpg	fe1c78e4-6207-45d2-a5c0-4c1f35b7e26d/1798637525778.jpg	published	f	2026-12-30 13:32:08.131431+00
a701de06-66d1-4fef-816c-e3525cc61949	fe1c78e4-6207-45d2-a5c0-4c1f35b7e26d	Traditional Khmer Chek Khtis (Bananas in Coconut Milk)	A classic Cambodian comfort dessert featuring tender, slightly firm bananas simmered in fragrant coconut milk, caramelized palm sugar, and pandan. Finished with chewy tapioca pearls, a pinch of sea salt, and toasted sesame seeds, it strikes a warm balance between creamy sweetness and subtle savory notes.	Khmer	Medium	15	25	4	{"6 whole Small ripe bananas (chek nam wa or ladyfinger) (peeled and halved lengthwise or into chunks)","400 ml Coconut milk (full-fat)","150 ml Water (for simmering)","3 tbsp Palm sugar (shaved or chopped (or brown sugar))","2 tbsp Small tapioca pearls (sago) (rinsed)","2 leaves Fresh pandan leaves (tied into a knot)","0.25 tsp Salt (to balance sweetness)","1 tsb Black or white sesame seeds (toasted, for garnish)"}	{"Simmer the Tapioca Pearls: Bring a small pot of water to a boil, add the rinsed tapioca pearls, and simmer for about 8 minutes until mostly translucent with a tiny white dot in the center. Drain, rinse with cold water to stop cooking, and set aside.","Infuse the Coconut Base: In a medium saucepan over low-medium heat, combine the coconut milk, 150 ml water, palm sugar, salt, and knotted pandan leaves. Stir gently until the palm sugar dissolves completely, taking care not to let the coconut milk boil aggressively.","Cook the Bananas: Slide the banana pieces into the warm coconut milk. Simmer gently for 5 to 7 minutes until the bananas are tender and heated through while still holding their shape.","Combine & Garnish: Stir the cooked tapioca pearls into the pot and warm through for 1 minute, then remove the pandan leaves. Ladle into bowls and top generously with toasted sesame seeds before serving."}	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/recipe-images/fe1c78e4-6207-45d2-a5c0-4c1f35b7e26d/1798638285524.jpg	fe1c78e4-6207-45d2-a5c0-4c1f35b7e26d/1798638285524.jpg	published	f	2026-12-30 13:44:46.482671+00
b9e3bea2-ae9b-47df-a2c8-b5f9b7f4986d	d83a5e70-9e20-442b-83cf-baa177f7d1e4	Crispy Fried Fish with Fresh Vegetables	Delicious crispy fried fish served with fresh vegetables, rice vermicelli, green mango, and sweet and sour fish sauce.	Khmer	Medium	25	20	4	{"1 kg Fresh whole fish","400 g Rice vermicelli","2 Cucumber","1 Green mango","1 plate Lettuce","1 small bunch Fresh mint leaves","5 cloves Garlic","3 Red chili","2 Lime","3 tablespoons Fish sauce","2 tablespoons Sugar","1 teaspoon Salt","1 teaspoon Chicken seasoning powder","For frying Cooking oil"}	{"Prepare the Fish: 1. Clean the fish thoroughly.\n2. Make a few shallow cuts on both sides.\n3. Season with salt and chicken seasoning powder.\n4. Leave for 15 minutes.","Prepare the Vegetables: 1. Wash the cucumber, lettuce, and mint leaves.\n2. Slice the cucumber thinly.\n3. Shred the green mango into thin strips.\n4. Set aside.","Fry the Fish: 1. Heat cooking oil in a pan.\n2. Make sure the oil is hot enough.\n3. Carefully add the fish.\n4. Fry until golden brown and crispy.\n5. Remove and drain excess oil.","Prepare the Rice Vermicelli: 1. Boil water in a pot.\n2. Cook the rice vermicelli until soft.\n3. Drain and rinse with cold water.\n4. Set aside.","Prepare the Dipping Sauce: 1. Chop the garlic and chili.\n2. Mix fish sauce, sugar, lime juice, and a little water.\n3. Add garlic and chili.\n4. Stir until the sugar dissolves.\n5. Taste and adjust the flavor.","Serve the Dish: 1. Place the crispy fried fish on a large serving plate.\n2. Arrange rice vermicelli beside the fish.\n3. Add cucumber, green mango, lettuce, and mint.\n4. Serve with sweet and sour fish sauce."}	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/recipe-images/d83a5e70-9e20-442b-83cf-baa177f7d1e4/1798680472412.jpg	d83a5e70-9e20-442b-83cf-baa177f7d1e4/1798680472412.jpg	published	f	2026-12-31 01:27:55.3499+00
2f8935a1-004a-4c36-b885-8abfe06be9b1	3505d0e2-1b6a-4b11-b38a-7e85f3978b36	Beef Lok Lak  ឆាឡុកឡាក់សាច់គោ	A beloved Cambodian classic featuring tender, marinated beef cubes seared quickly over high heat for a smoky, savory-sweet glaze. Served over crisp lettuce, juicy tomatoes, and onions, it is traditionally paired with a zesty Kampot black pepper and lime dipping sauce.	Khmer	Easy	20	10	4	{"500 g beef tenderloin or sirloin (cut into 2cm cubes)","1 tbsp oyster sauce","1 tbsp soy sauce","1 tbsp fish sauce","1 tbsp palm sugar or brown sugar","3 cloves garlic (finely minced)","2 tbsp vegetable oil (for searing)","1 head green leaf or romaine lettuce (washed and separated)","2 whole ripe tomatoes (sliced into rounds)","1 whole red onion (thinly sliced)","2 tbsp fresh lime juice (for the dipping sauce)","1 tsp Kampot black pepper (freshly cracked, for dipping sauce)","0.5 tsp sea salt (for dipping sauce)"}	{"Marinate the Beef: In a medium bowl, whisk together the oyster sauce, soy sauce, fish sauce, palm sugar, and minced garlic. Add the cubed beef, toss to coat evenly, and let it marinate for at least 15 minutes.","Prepare the Platter & Dipping Sauce: Arrange the lettuce leaves, tomato slices, and red onion rings neatly on a large serving plate. In a small dipping bowl, mix the fresh lime juice, cracked Kampot black pepper, and sea salt until the salt dissolves.","Sear the Beef: • \n\t• Heat the vegetable oil in a wok or large skillet over high heat until shimmering. Add the marinated beef in a single layer (work in batches if needed) and sear for 1 to 2 minutes per side until caramelized on the outside and tender inside.","Plate and Serve: Spoon the hot beef and any pan juices directly over the bed of fresh vegetables on your platter. Serve immediately alongside the pepper-lime dipping sauce."}	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/recipe-images/3505d0e2-1b6a-4b11-b38a-7e85f3978b36/1798697582769.jpg	3505d0e2-1b6a-4b11-b38a-7e85f3978b36/1798697582769.jpg	published	f	2026-12-31 06:10:01.785779+00
7032a153-b575-443e-a145-8307268339f5	3505d0e2-1b6a-4b11-b38a-7e85f3978b36	Authentic Roman Spaghetti Carbonara	A rich, silky Roman pasta classic made with crispy cured pork, sharp Pecorino cheese, black pepper, and a velvety egg yolk emulsion. It is deeply savory, comforting, and comes together in the time it takes to boil pasta—no heavy cream required.	Italian	Medium	10	15	4	{"400 g Spaghetti (bronze-die extruded if available)","150 g Guanciale or Pancetta (cut into thick 1cm strips)","4 large Egg yolks (room temperature)","1 large Whole egg (room temperature)","80 g Pecorino Romano cheese (finely grated, plus extra for serving)","1 tsp Black pepper (freshly cracked)","1 tbsp Kosher salt (for the pasta water)"}	{"Boil the Pasta Water: Bring a large pot of water to a rolling boil. Add the salt, then drop in the spaghetti and cook for 1 to 2 minutes less than the package instructions until just shy of al dente.","Crisp the Guanciale: While the water heats, place the guanciale strips in a cold, wide skillet over medium-low heat. Cook slowly until the fat renders out and the meat turns golden and crispy. Turn off the heat and leave the rendered fat in the pan.","Whisk the Egg & Cheese Paste: In a medium bowl, whisk together the egg yolks, whole egg, finely grated Pecorino Romano, and freshly cracked black pepper until a thick, smooth paste forms.","Toss & Emulsify the Sauce: Reserve 1 cup of starchy pasta water, then transfer the spaghetti directly into the skillet with the warm guanciale. Remove the pan completely from the burner. Pour in the egg mixture along with a splash of hot pasta water, tossing vigorously for 1 to 2 minutes until creamy and glossy."}	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/recipe-images/3505d0e2-1b6a-4b11-b38a-7e85f3978b36/1798698859417.jpg	3505d0e2-1b6a-4b11-b38a-7e85f3978b36/1798698859417.jpg	published	f	2026-12-31 06:34:22.779933+00
cb0d9b9c-4a76-48b1-bb60-c995055d2c58	7d66a6c2-26ab-4ca3-9209-24db09208042	Crispy Shrimp Tempura Udon	Chewy, thick wheat udon noodles served in a rich, savory dashi soy broth. Topped with golden, crispy shrimp tempura, tender baby bok choy, decorative shiitake mushrooms, narutomaki fish cake, and fresh scallions for a comforting Japanese noodle soup.	Japanese	Medium	20	20	2	{"400 g Fresh or frozen udon noodles (separated)","4 pcs Large shrimp (peeled, deveined, tails on)","600 ml Dashi broth (kombu and bonito stock)","2 tbsp Soy sauce (light or usukuchi preferred)","2 tbsp Mirin (sweet rice wine)","0.5 tsp Sugar (optional, to balance saltiness)","0.5 cup Tempura flour (plus extra for dusting)","0.5 cup Ice-cold water (sparkling or still)","2 pcs Fresh shiitake mushrooms (stems removed, star-cut tops)","1 head Baby bok choy (halved lengthwise)","4 slices Narutomaki (pink swirl fish cake)","2 stalks Green onions (finely chopped)","1 sheet Nori seaweed (cut into thin strips)","1 tsp Shichimi togarashi & sesame seeds (for garnish)","2 cups Vegetable oil (for deep frying)"}	{"Prep the Shrimp & Veggies: Make 3–4 shallow diagonal cuts on the belly side of each shrimp and gently press them straight so they don't curl while frying. Score a decorative star pattern into the tops of the shiitake mushrooms and halve the baby bok choy.","Simmer the Udon Broth: In a medium pot, combine the dashi broth, soy sauce, mirin, and sugar. Bring to a gentle simmer over medium heat, add the shiitake mushrooms and bok choy for the last 2–3 minutes until tender, then remove the vegetables and keep the broth warm.","Fry the Shrimp Tempura: Heat the frying oil in a deep pan. Lightly dust the shrimp in dry tempura flour. Whisk the remaining tempura flour with ice-cold water until just combined (leave a few lumps). Dip each shrimp in the batter and fry for 2–3 minutes until crisp and pale golden. Drain on a wire rack.","Cook the Noodles: Boil a separate pot of water and cook the udon noodles according to package instructions (usually 2–3 minutes for frozen or fresh udon). Drain thoroughly and divide evenly into two deep ramen or udon bowls.","Assemble & Garnish: Ladle the hot dashi broth over the noodles. Arrange the bok choy, shiitake mushrooms, narutomaki slices, and crispy shrimp tempura on top. Finish with chopped green onions, shredded nori, sesame seeds, and a pinch of shichimi togarashi."}	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/recipe-images/7d66a6c2-26ab-4ca3-9209-24db09208042/1798700281409.jpg	7d66a6c2-26ab-4ca3-9209-24db09208042/1798700281409.jpg	published	f	2026-12-31 06:58:04.087748+00
eac38c16-7163-4adc-9bb1-90f2288dcd9b	7d66a6c2-26ab-4ca3-9209-24db09208042	Charcoal-Grilled Giant River Prawns with Spicy Seafood Sauce	Split jumbo freshwater river prawns grilled over hot charcoal until smoky, sweet, and tender, with rich, creamy prawn roe bubbling in the head. Served alongside a punchy, zesty green chili, garlic, and lime seafood dipping sauce.	Khmer	Easy	15	10	2	{"5 pcs Giant freshwater river prawns (butterflied lengthwise, deveined)","1 tbsp Neutral cooking oil or melted butter (for brushing)","0.25 tsp Sea salt (for seasoning prawns)","6 cloves Garlic (peeled)","2 roots Red bird's eye chilies (cleaned (or 3 tbsp chopped stems))","2 pcs Red bird's eye chilies (stems removed, for color)","3 tbsp Fresh lime juice (freshly squeezed)","2.5 tbsp Fish sauce (good quality)","1.5 tbsp Palm sugar (finely grated or softened)","1 tbsp Warm water (to dissolve sugar)"}	{"Butterfly & Clean the Prawns: 1. \n\t• Using sharp kitchen shears and a heavy knife, split each giant river prawn lengthwise down the back from head to tail without cutting all the way through the bottom shell. Remove the dark digestive tract along the back, keeping the orange head roe intact.","Pound the Spicy Seafood Sauce: 2. \n\t•  In a mortar and pestle (or small food processor), pound the garlic, green and red chilies, and cilantro roots into a coarse paste. Stir in the palm sugar, warm water, fish sauce, and lime juice until the sugar dissolves and the sauce is bright, sour, spicy, and savory.","Prep the Charcoal Grill: Light your charcoal grill until the coals are glowing red with a light layer of white ash. Lightly brush the exposed prawn meat and roe with neutral oil or melted butter and sprinkle with a pinch of sea salt.","Grill the Prawns: 4. \n\t• Place the prawns shell-side down directly over medium-high heat. Grill covered or uncovered for 6–8 minutes until the shells turn bright red-orange, the meat turns opaque white, and the roe in the heads bubbles. Do not flip them meat-side down, or the creamy roe will fall out.","Plate & Serve: Arrange the hot grilled prawns on a serving platter around a small bowl of the green chili seafood sauce. Spoon a little sauce directly over the prawn meat and head roe just before eating."}	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/recipe-images/7d66a6c2-26ab-4ca3-9209-24db09208042/1798702221147.jpg	7d66a6c2-26ab-4ca3-9209-24db09208042/1798702221147.jpg	published	f	2026-12-31 07:30:23.405496+00
d24dd612-b6e4-4e02-8c49-76a2a53f874c	d83a5e70-9e20-442b-83cf-baa177f7d1e4	Italian Garlic Butter Steak	A juicy and tender Italian-style steak seasoned with garlic, rosemary, olive oil, and butter, served with roasted potatoes and fresh vegetables.	Italian	Medium	15	15	2	{"2 pieces Ribeye steak","4 cloves Garlic","2 sprigs Fresh rosemary","2 tablespoons Unsalted butter","2 tablespoons Olive oil","1 teaspoon Black pepper","1 teaspoon Salt","0.5 Lemon","100 g Cherry tomatoes","2 medium Potatoes","1 tablespoon Fresh parsley"}	{"Prepare the Steak: 1. Remove the steak from the refrigerator.\n2. Pat dry with paper towels.\n3. Season both sides with salt and black pepper.\n4. Let it rest for 15 minutes.","Prepare the Ingredients: 1. Peel and crush the garlic.\n2. Wash the rosemary and parsley.\n3. Cut the potatoes into small pieces.\n4. Wash the cherry tomatoes.","Cook the Steak: 1. Heat olive oil in a frying pan.\n2. Place the steak in the hot pan.\n3. Cook each side until nicely browned.\n4. Add butter, garlic, and rosemary.\n5. Spoon the melted garlic butter over the steak.\n6. Cook to your preferred doneness, checking the internal temperature with a food thermometer.","Prepare the Side Dishes: 1. Roast the potatoes until golden and tender.\n2. Cook the cherry tomatoes with a little olive oil.\n3. Add salt and black pepper to taste.","Rest the Steak: 1. Remove the steak from the pan.\n2. Let it rest for 5–10 minutes.\n3. Add a little lemon juice if desired.","Serve the Steak: 1. Place the steak on a serving plate.\n2. Add roasted potatoes and cherry tomatoes.\n3. Pour garlic butter sauce over the steak.\n4. Garnish with fresh rosemary and parsley."}	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/recipe-images/d83a5e70-9e20-442b-83cf-baa177f7d1e4/1798703265355.jpg	d83a5e70-9e20-442b-83cf-baa177f7d1e4/1798703265355.jpg	published	f	2026-12-31 07:47:48.301185+00
814a52d1-ef60-4fee-adb1-f03c7ba2148a	855cc447-12b0-4c1e-abe5-c4a4c18e162f	KoKo Khmer	This is easy make you follow.	Khmer	Easy	15	25	4	{"500 g fish (cut it small)"}	{"Corrot: Clean it and cut it."}	https://hlqfwvmmbdlejilmkvwa.supabase.co/storage/v1/object/public/recipe-images/855cc447-12b0-4c1e-abe5-c4a4c18e162f/1798705459151.jpg	855cc447-12b0-4c1e-abe5-c4a4c18e162f/1798705459151.jpg	published	f	2026-12-31 08:24:21.406294+00
\.


--
-- Name: comments comments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT comments_pkey PRIMARY KEY (id);


--
-- Name: likes likes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.likes
    ADD CONSTRAINT likes_pkey PRIMARY KEY (id);


--
-- Name: likes likes_recipe_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.likes
    ADD CONSTRAINT likes_recipe_id_user_id_key UNIQUE (recipe_id, user_id);


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_username_key UNIQUE (username);


--
-- Name: ratings ratings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ratings
    ADD CONSTRAINT ratings_pkey PRIMARY KEY (recipe_id, user_id);


--
-- Name: recipes recipes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recipes
    ADD CONSTRAINT recipes_pkey PRIMARY KEY (id);


--
-- Name: comments comments_recipe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT comments_recipe_id_fkey FOREIGN KEY (recipe_id) REFERENCES public.recipes(id) ON DELETE CASCADE;


--
-- Name: comments comments_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT comments_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: likes likes_recipe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.likes
    ADD CONSTRAINT likes_recipe_id_fkey FOREIGN KEY (recipe_id) REFERENCES public.recipes(id) ON DELETE CASCADE;


--
-- Name: likes likes_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.likes
    ADD CONSTRAINT likes_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: profiles profiles_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: ratings ratings_recipe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ratings
    ADD CONSTRAINT ratings_recipe_id_fkey FOREIGN KEY (recipe_id) REFERENCES public.recipes(id) ON DELETE CASCADE;


--
-- Name: ratings ratings_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ratings
    ADD CONSTRAINT ratings_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: recipes recipes_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recipes
    ADD CONSTRAINT recipes_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: comments add own comment; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "add own comment" ON public.comments FOR INSERT WITH CHECK (((user_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM public.recipes r
  WHERE (r.id = comments.recipe_id)))));


--
-- Name: likes add own like; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "add own like" ON public.likes FOR INSERT WITH CHECK (((user_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM public.recipes r
  WHERE (r.id = likes.recipe_id)))));


--
-- Name: ratings add own rating; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "add own rating" ON public.ratings FOR INSERT WITH CHECK (((user_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM public.recipes r
  WHERE ((r.id = ratings.recipe_id) AND (r.user_id <> auth.uid()))))));


--
-- Name: recipes add own recipe; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "add own recipe" ON public.recipes FOR INSERT WITH CHECK ((user_id = auth.uid()));


--
-- Name: ratings change own rating; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "change own rating" ON public.ratings FOR UPDATE USING ((user_id = auth.uid()));


--
-- Name: comments; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

--
-- Name: comments delete own comment; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "delete own comment" ON public.comments FOR DELETE USING (((user_id = auth.uid()) OR public.is_admin()));


--
-- Name: recipes delete own recipe; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "delete own recipe" ON public.recipes FOR DELETE USING (((user_id = auth.uid()) OR public.is_admin()));


--
-- Name: profiles edit own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "edit own profile" ON public.profiles FOR UPDATE USING ((id = auth.uid()));


--
-- Name: recipes edit own recipe; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "edit own recipe" ON public.recipes FOR UPDATE USING (((user_id = auth.uid()) OR public.is_admin()));


--
-- Name: likes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;

--
-- Name: profiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

--
-- Name: ratings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;

--
-- Name: comments read comments; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "read comments" ON public.comments FOR SELECT USING ((EXISTS ( SELECT 1
   FROM public.recipes r
  WHERE (r.id = comments.recipe_id))));


--
-- Name: likes read likes; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "read likes" ON public.likes FOR SELECT USING (true);


--
-- Name: profiles read profiles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "read profiles" ON public.profiles FOR SELECT USING (true);


--
-- Name: ratings read ratings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "read ratings" ON public.ratings FOR SELECT USING (true);


--
-- Name: recipes read recipes; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "read recipes" ON public.recipes FOR SELECT USING (((status = 'published'::text) OR (user_id = auth.uid()) OR public.is_admin()));


--
-- Name: recipes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;

--
-- Name: likes remove own like; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "remove own like" ON public.likes FOR DELETE USING ((user_id = auth.uid()));


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: -
--

GRANT USAGE ON SCHEMA public TO postgres;
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO service_role;


--
-- Name: FUNCTION admin_delete_user(target uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.admin_delete_user(target uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.admin_delete_user(target uuid) TO authenticated;
GRANT ALL ON FUNCTION public.admin_delete_user(target uuid) TO service_role;


--
-- Name: FUNCTION admin_list_users(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.admin_list_users() FROM PUBLIC;
GRANT ALL ON FUNCTION public.admin_list_users() TO authenticated;
GRANT ALL ON FUNCTION public.admin_list_users() TO service_role;


--
-- Name: FUNCTION get_public_site_stats(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.get_public_site_stats() TO anon;
GRANT ALL ON FUNCTION public.get_public_site_stats() TO authenticated;
GRANT ALL ON FUNCTION public.get_public_site_stats() TO service_role;


--
-- Name: FUNCTION handle_new_user(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.handle_new_user() TO anon;
GRANT ALL ON FUNCTION public.handle_new_user() TO authenticated;
GRANT ALL ON FUNCTION public.handle_new_user() TO service_role;


--
-- Name: FUNCTION is_admin(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.is_admin() TO anon;
GRANT ALL ON FUNCTION public.is_admin() TO authenticated;
GRANT ALL ON FUNCTION public.is_admin() TO service_role;


--
-- Name: TABLE recipes; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.recipes TO service_role;
GRANT SELECT ON TABLE public.recipes TO anon;
GRANT SELECT,DELETE ON TABLE public.recipes TO authenticated;


--
-- Name: COLUMN recipes.user_id; Type: ACL; Schema: public; Owner: -
--

GRANT INSERT(user_id) ON TABLE public.recipes TO authenticated;


--
-- Name: COLUMN recipes.title; Type: ACL; Schema: public; Owner: -
--

GRANT INSERT(title),UPDATE(title) ON TABLE public.recipes TO authenticated;


--
-- Name: COLUMN recipes.description; Type: ACL; Schema: public; Owner: -
--

GRANT INSERT(description),UPDATE(description) ON TABLE public.recipes TO authenticated;


--
-- Name: COLUMN recipes.category; Type: ACL; Schema: public; Owner: -
--

GRANT INSERT(category),UPDATE(category) ON TABLE public.recipes TO authenticated;


--
-- Name: COLUMN recipes.difficulty; Type: ACL; Schema: public; Owner: -
--

GRANT INSERT(difficulty),UPDATE(difficulty) ON TABLE public.recipes TO authenticated;


--
-- Name: COLUMN recipes.prep_time; Type: ACL; Schema: public; Owner: -
--

GRANT INSERT(prep_time),UPDATE(prep_time) ON TABLE public.recipes TO authenticated;


--
-- Name: COLUMN recipes.cook_time; Type: ACL; Schema: public; Owner: -
--

GRANT INSERT(cook_time),UPDATE(cook_time) ON TABLE public.recipes TO authenticated;


--
-- Name: COLUMN recipes.servings; Type: ACL; Schema: public; Owner: -
--

GRANT INSERT(servings),UPDATE(servings) ON TABLE public.recipes TO authenticated;


--
-- Name: COLUMN recipes.ingredients; Type: ACL; Schema: public; Owner: -
--

GRANT INSERT(ingredients),UPDATE(ingredients) ON TABLE public.recipes TO authenticated;


--
-- Name: COLUMN recipes.instructions; Type: ACL; Schema: public; Owner: -
--

GRANT INSERT(instructions),UPDATE(instructions) ON TABLE public.recipes TO authenticated;


--
-- Name: COLUMN recipes.image_url; Type: ACL; Schema: public; Owner: -
--

GRANT INSERT(image_url),UPDATE(image_url) ON TABLE public.recipes TO authenticated;


--
-- Name: COLUMN recipes.image_path; Type: ACL; Schema: public; Owner: -
--

GRANT INSERT(image_path),UPDATE(image_path) ON TABLE public.recipes TO authenticated;


--
-- Name: COLUMN recipes.status; Type: ACL; Schema: public; Owner: -
--

GRANT INSERT(status),UPDATE(status) ON TABLE public.recipes TO authenticated;


--
-- Name: FUNCTION search_by_ingredient(term text); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.search_by_ingredient(term text) TO anon;
GRANT ALL ON FUNCTION public.search_by_ingredient(term text) TO authenticated;
GRANT ALL ON FUNCTION public.search_by_ingredient(term text) TO service_role;


--
-- Name: TABLE comments; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.comments TO service_role;
GRANT SELECT ON TABLE public.comments TO anon;
GRANT SELECT,INSERT,DELETE ON TABLE public.comments TO authenticated;


--
-- Name: TABLE likes; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.likes TO service_role;
GRANT SELECT ON TABLE public.likes TO anon;
GRANT SELECT,INSERT,DELETE ON TABLE public.likes TO authenticated;


--
-- Name: TABLE profiles; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.profiles TO service_role;
GRANT SELECT ON TABLE public.profiles TO anon;
GRANT SELECT ON TABLE public.profiles TO authenticated;


--
-- Name: COLUMN profiles.username; Type: ACL; Schema: public; Owner: -
--

GRANT UPDATE(username) ON TABLE public.profiles TO authenticated;


--
-- Name: COLUMN profiles.full_name; Type: ACL; Schema: public; Owner: -
--

GRANT UPDATE(full_name) ON TABLE public.profiles TO authenticated;


--
-- Name: COLUMN profiles.avatar_url; Type: ACL; Schema: public; Owner: -
--

GRANT UPDATE(avatar_url) ON TABLE public.profiles TO authenticated;


--
-- Name: COLUMN profiles.avatar_path; Type: ACL; Schema: public; Owner: -
--

GRANT UPDATE(avatar_path) ON TABLE public.profiles TO authenticated;


--
-- Name: COLUMN profiles.bio; Type: ACL; Schema: public; Owner: -
--

GRANT UPDATE(bio) ON TABLE public.profiles TO authenticated;


--
-- Name: COLUMN profiles.favorite_cuisine; Type: ACL; Schema: public; Owner: -
--

GRANT UPDATE(favorite_cuisine) ON TABLE public.profiles TO authenticated;


--
-- Name: COLUMN profiles.cover_url; Type: ACL; Schema: public; Owner: -
--

GRANT UPDATE(cover_url) ON TABLE public.profiles TO authenticated;


--
-- Name: COLUMN profiles.cover_path; Type: ACL; Schema: public; Owner: -
--

GRANT UPDATE(cover_path) ON TABLE public.profiles TO authenticated;


--
-- Name: TABLE ratings; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.ratings TO service_role;
GRANT SELECT ON TABLE public.ratings TO anon;
GRANT SELECT,INSERT,UPDATE ON TABLE public.ratings TO authenticated;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- PostgreSQL database dump complete
--

\unrestrict Yv1q3AMvMuDz35gbdsSDT9HOnEzqImDmiiGCoxfgCrrn4PLOmrzF5vlz8xdqWWL

