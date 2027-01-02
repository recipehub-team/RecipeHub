# RecipeHub

RecipeHub is a static HTML, CSS, and JavaScript frontend for discovering, creating, and managing community recipes. The interface includes recipe browsing, search and filtering, authentication screens, profiles, recipe creation, comments, likes, and reporting.

## Features

- Browse and search recipes
- View recipe details, comments, threaded replies (including cook replies), likes, and star ratings
- View public cook profiles by clicking a cook's avatar or name
- Chat directly with cooks in real time
- View notifications for new messages, comments, and likes on your recipes (with a navbar avatar badge)
- Register and log in
- Create and manage recipes
- Upload recipe images through Supabase Storage
- Manage a user profile
- Report inappropriate recipe content

## Project structure

```text
frontend/
  Audio/
  Css/
  images/
  js/
  *.html
backend/
  admin-setup.sql
  (run supabase-setup.sql, then admin-setup.sql)
  supabase-setup.sql
```

The browser application lives in `frontend/`. Supabase database setup scripts live in `backend/`. Supabase provides the backend API; this repository does not include a separate application server.

## Requirements

- A modern web browser
- A local static web server
- A Supabase project (for authentication and application data)

The frontend uses Supabase for authentication, storage, and application data. Configure the browser-safe Supabase URL and publishable key in `frontend/js/config.js` before using data-backed features.

## Run locally

From the repository root, serve the frontend files with a static server. For example:

```powershell
cd frontend
python -m http.server 8000
```

Then open `http://localhost:8081/index.html`.

Alternatively, open the folder with VS Code and use a Live Server-style extension.

## Supabase setup

Run `backend/supabase-setup.sql` in the Supabase SQL Editor for a new project. For an existing project, run `backend/supabase-frontend-integration.sql` instead of rerunning the setup script. Run `backend/admin-setup.sql` if you need the admin setup. Ensure the following resources are available in your Supabase project:

- Authentication
- `recipes`, `comments`, `likes`, `ratings`, `messages`, and `profiles` tables
- `get_public_site_stats` RPC function
- Storage bucket for recipe images
- Appropriate Row Level Security policies
- Optional: enable Realtime replication for `public.messages` in **Database → Publications** for instant chat delivery

Do not expose a Supabase secret/service-role key in browser frontend code. Use only browser-safe credentials and restrict access with Supabase RLS policies.

## Main pages

- `frontend/index.html` — Home page
- `frontend/explore_recipes.html` — Browse/search recipes
- `frontend/recipes.ditail.html` — Recipe details
- `frontend/create-recipe.html` — Create a recipe
- `frontend/my_recipe.html` — User-created recipes
- `frontend/profile.html` — Profile (and public cook profiles via `?id=` or `?cook=`)
- `frontend/chat.html` — Direct chat with cooks
- `frontend/notifications.html` — Notifications (messages, comments, and likes)
- `frontend/edit-profile.html` — Edit profile
- `frontend/password.html` — Change password
- `frontend/login.html` — Login
- `frontend/register.html` — Registration

## Notes

- This repository contains a static frontend and Supabase setup scripts; Supabase provides the backend API.
