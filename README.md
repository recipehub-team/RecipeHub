# RecipeHub

RecipeHub is a static HTML, CSS, and JavaScript frontend for discovering, creating, and managing community recipes. The interface includes recipe browsing, search and filtering, authentication screens, profiles, recipe creation, comments, likes, and reporting.

## Features

- Browse and search recipes
- View recipe details, comments, and likes
- Register and log in
- Create and manage recipes
- Upload recipe images through Supabase Storage
- Manage a user profile
- Report inappropriate recipe content

## Project structure

```text
Css/
js/
images/
Audio/
postman/
*.html
Dockerfile
.dockerignore
supabase-setup.sql
```

## Requirements

- A modern web browser
- A local static web server
- Docker, if using the container instructions
- A Supabase project for authentication and application data

## Run locally

From the repository root, serve the files with a static server. For example:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000/index.html`.

## Run with Docker

Build and run the static site from the repository root:

```powershell
docker build -t recipehub .
docker run --rm -p 8080:80 recipehub
```

Then open `http://localhost:8080`.

## Postman

Import `postman/RecipeHub.postman_collection.json` into Postman and set its `supabaseUrl`, `publishableKey`, and test account variables. Run **Sign in** first to populate the collection's `accessToken` and `userId` variables before using authenticated profile requests.

## Supabase setup

Run `supabase-setup.sql` in the Supabase SQL Editor for a new project. For an existing project, run the cover-photo migration at the end of that file. Ensure the following resources are available:

- Authentication
- `recipes`, `comments`, `likes`, `reports`, and profile-related tables used by the JavaScript
- `get_public_site_stats` RPC function
- Storage bucket for recipe images
- Appropriate Row Level Security policies

Do not expose a Supabase secret/service-role key in browser frontend code. Use only browser-safe credentials and restrict access with Supabase RLS policies.

## Main pages

- `index.html` — Home page
- `explore_recipes.html` — Browse/search recipes
- `recipes.ditail.html` — Recipe details
- `create-recipe.html` — Create a recipe
- `my_recipe.html` — User-created recipes
- `profile.html` — Profile
- `login.html` — Login
- `register.html` — Registration

## Notes

- This repository is a static frontend; Supabase provides authentication, storage, and the data API.
- The Docker image serves the static files through Nginx.
