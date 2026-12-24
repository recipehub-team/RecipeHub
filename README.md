# RecipeHub Frontend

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

Frontend/
 Css/
 js/
 images/
 Audio/
 *.html
```

The application pages are under `Frontend/Frontend/`.

## Requirements

- A modern web browser
- A local static web server
- A Supabase project (for authentication and application data)

The pages currently reference Supabase JavaScript and application configuration that are not present in this ZIP (including `js/supabase-client.js` and the referenced configuration). Add those files and configure their placeholders before using data-backed features.

## Run locally

From the `Frontend/Frontend` directory, serve the files with a static server. For example:

```powershell
cd Frontend\Frontend
python -m http.server 8000
```

Then open `http://localhost:8000/index.html`.

Alternatively, open the folder with VS Code and use a Live Server-style extension.

## Supabase setup

Configure the missing Supabase client module for the project's Supabase URL and publishable/anonymous key, then ensure the following resources are available in your Supabase project:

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
- `my_profile.html` — Profile
- `login.html` — Login
- `register.html` — Registration

## Notes

- This repository is frontend-only in the supplied ZIP.
- A backend/API server is not included; Supabase is used by the application.
- The JS and HTML may reference additional setup/configuration files that should be restored or added before running.
- The ZIP includes a `.git` directory and should be cleaned if it is not needed before distribution.
