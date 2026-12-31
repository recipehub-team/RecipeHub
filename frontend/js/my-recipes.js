/* ============================================================
   RecipeHub - My Recipes Page Logic (my-recipes.js)
   Works with live Supabase when configured, or localStorage in
   standalone mode (reads recipes saved from create-recipe.html).
   ============================================================ */

document.addEventListener("DOMContentLoaded", async () => {
    const grid = document.getElementById("myRecipesGrid");
    if (!grid) return;

    const RH = window.RecipeHub;
    const cfg = window.RECIPEHUB_CONFIG || {};
    const useSupabase = Boolean(RH && typeof RH.isConfigured === "function" && RH.isConfigured());

    const statusFilter = document.getElementById("myRecipesStatusFilter");
    const countPublished = document.getElementById("myCountPublished");
    const countDrafts = document.getElementById("myCountDrafts");
    const countLikes = document.getElementById("myCountLikes");

    if (!useSupabase) {
        const CUSTOM_RECIPES_KEY = "recipehub_custom_recipes_v1";
        const LIKES_KEY = "recipehub_detail_likes_v1";
        const DISLIKES_KEY = "recipehub_detail_dislikes_v1";
        const REACTION_RECIPES_KEY = "recipehub_reaction_recipes_v1";

        const escapeHtml = (value) =>
            String(value ?? "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");

        const formatDuration = (minutes) => {
            const m = Math.max(0, Number(minutes) || 0);
            if (m < 60) return `${m} mins`;
            const h = Math.floor(m / 60);
            const rem = m % 60;
            return rem ? `${h} hr ${rem} min` : `${h} hr`;
        };

        const readJson = (key, fallback) => {
            try {
                const raw = localStorage.getItem(key);
                return raw ? JSON.parse(raw) : fallback;
            } catch (_e) {
                return fallback;
            }
        };

        const writeJson = (key, value) => {
            try {
                localStorage.setItem(key, JSON.stringify(value));
            } catch (_e) {
                // Ignore storage write errors
            }
        };

        let currentUser = readJson("recipehub_user", null);

        if (!currentUser || !currentUser.loggedIn) {
            const guardContainer = document.getElementById("guardContainer");
            if (guardContainer) {
                guardContainer.innerHTML = `
                    <div class="card" style="max-width:540px;margin:32px auto;padding:40px 28px;text-align:center;">
                        <div style="margin-bottom:14px;color:var(--green);" aria-hidden="true"><svg class="ui-icon ui-icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg></div>
                        <h2 style="font-size:22px;color:var(--dark-green);margin-bottom:10px;">Please log in to your account</h2>
                        <p style="font-size:14px;color:var(--text-soft);line-height:1.6;margin-bottom:24px;">
                            Log in to view, edit, or delete the recipes you have shared.
                        </p>
                        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
                            <a href="./login.html?next=my_recipe.html" class="btn btn-primary">Log in</a>
                            <a href="./register.html?next=my_recipe.html" class="btn btn-outline">Register</a>
                        </div>
                    </div>
                `;
            }
            return;
        }

        const readCustomRecipes = () => {
            const parsed = readJson(CUSTOM_RECIPES_KEY, []);
            return Array.isArray(parsed) ? parsed : [];
        };

        const writeCustomRecipes = (list) => {
            writeJson(CUSTOM_RECIPES_KEY, list);
        };

        let myRecipes = [];

        const refreshLocalRecipes = () => {
            const userEmail = String(currentUser.email || "").toLowerCase();
            const likesMap = readJson(LIKES_KEY, {});
            myRecipes = readCustomRecipes().filter((r) => {
                if (!r.ownerEmail) return true;
                return String(r.ownerEmail).toLowerCase() === userEmail;
            });

            const published = myRecipes.filter((r) => (r.status || "published") === "published").length;
            const drafts = myRecipes.filter((r) => r.status === "draft").length;
            const totalLikes = myRecipes.reduce(
                (acc, r) => acc + (Number(r.likes) || 0) + (likesMap[r.id] ? 1 : 0),
                0
            );

            if (countPublished) countPublished.textContent = String(published);
            if (countDrafts) countDrafts.textContent = String(drafts);
            if (countLikes) countLikes.textContent = String(totalLikes);

            renderLocal();
        };

        const statusBadge = (status) => {
            const s = String(status || "published").toLowerCase();
            if (s === "draft") return `<span class="badge badge-gold">Draft</span>`;
            if (s === "hidden") return `<span class="badge badge-red">Hidden</span>`;
            return `<span class="badge badge-green">Published</span>`;
        };

        const renderLocal = () => {
            const filter = statusFilter ? statusFilter.value : "all";
            const likesMap = readJson(LIKES_KEY, {});
            const dislikesMap = readJson(DISLIKES_KEY, {});
            const list =
                filter === "all"
                    ? myRecipes
                    : myRecipes.filter((r) => (r.status || "published") === filter);

            if (list.length === 0) {
                grid.innerHTML = `
                    <div class="empty-state" style="grid-column:1 / -1;">
                        <div class="empty-icon"><svg class="ui-icon ui-icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"></path><line x1="6" x2="18" y1="17" y2="17"></line></svg></div>
                        <h3>${myRecipes.length === 0 ? "You Haven't Shared Any Recipes Yet" : "No Recipes in This Status"}</h3>
                        <p>${myRecipes.length === 0 ? "Share your favorite homemade dish and it will be saved right here in My Recipes!" : "Try selecting a different status filter above."}</p>
                        <a href="./create-recipe.html" class="btn btn-primary">+ Create Your First Recipe</a>
                    </div>`;
                return;
            }

            grid.innerHTML = list
                .map((r) => {
                    const totalTime = (Number(r.prep_time) || 0) + (Number(r.cook_time) || 0);
                    const detailHref = `./recipes.ditail.html?id=${encodeURIComponent(r.id)}`;
                    const editHref = `./create-recipe.html?id=${encodeURIComponent(r.id)}`;
                    const imgSrc = escapeHtml(r.image_url || "./images/dish-amok.jpg");
                    const likeTotal = (Number(r.likes) || 0) + (likesMap[r.id] ? 1 : 0);
                    const dislikeTotal = (Number(r.dislikes) || 0) + (dislikesMap[r.id] ? 1 : 0);
                    return `
                        <article class="recipe-card">
                            <div class="recipe-card-media">
                                <a href="${detailHref}" class="recipe-card-media-link">
                                    <img src="${imgSrc}" alt="${escapeHtml(r.title)}">
                                </a>
                                <span class="recipe-card-badge">${escapeHtml(r.category || "Khmer")}</span>
                            </div>
                            <div class="recipe-card-body">
                                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                                    ${statusBadge(r.status)}
                                    <div style="display:flex;align-items:center;gap:10px;">
                                        <small class="ui-icon-inline" style="color:var(--text-soft);font-size:11px;"><svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg> ${likeTotal} likes</small>
                                        <small class="ui-icon-inline" style="color:var(--text-soft);font-size:11px;"><svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path><path d="m12 13-1-1 2-2-3-3 2-2"></path></svg> ${dislikeTotal} dislikes</small>
                                    </div>
                                </div>
                                <h3 class="recipe-card-title"><a href="${detailHref}">${escapeHtml(r.title)}</a></h3>
                                <p class="recipe-card-desc">${escapeHtml(r.description || "")}</p>
                                <div class="recipe-card-meta">
                                    <span><svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="10" x2="14" y1="2" y2="2"></line><line x1="12" x2="15" y1="14" y2="11"></line><circle cx="12" cy="14" r="8"></circle></svg> ${formatDuration(totalTime)}</span>
                                    <span>• ${escapeHtml(r.difficulty || "Medium")}</span>
                                    <span>• ${Number(r.servings) || 1} servings</span>
                                </div>
                                <div class="recipe-card-owner-btns" style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;">
                                    <a href="${detailHref}" class="btn btn-soft btn-sm">View</a>
                                    <a href="${editHref}" class="btn btn-outline btn-sm">Edit</a>
                                    <button type="button" class="btn btn-outline btn-sm" data-local-share-recipe="${escapeHtml(r.id)}" data-recipe-title="${escapeHtml(r.title)}">Share</button>
                                    <button type="button" class="btn btn-outline btn-sm" style="color:var(--danger);border-color:var(--danger-soft);" data-local-delete-recipe="${escapeHtml(r.id)}" data-recipe-title="${escapeHtml(r.title)}">Delete</button>
                                </div>
                            </div>
                        </article>`;
                })
                .join("");
        };

        grid.addEventListener("click", async (event) => {
            const shareBtn = event.target.closest("[data-local-share-recipe]");
            if (shareBtn) {
                const id = shareBtn.dataset.localShareRecipe;
                const title = shareBtn.dataset.recipeTitle || "RecipeHub Recipe";
                const shareUrl = new URL(`./recipes.ditail.html?id=${encodeURIComponent(id)}`, window.location.href).href;
                try {
                    if (navigator.share) {
                        await navigator.share({ title, url: shareUrl });
                    } else if (navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(shareUrl);
                        shareBtn.textContent = "Copied!";
                        setTimeout(() => {
                            shareBtn.textContent = "Share";
                        }, 1500);
                    } else {
                        window.prompt("Copy this recipe link:", shareUrl);
                    }
                } catch (_e) {
                    // User cancelled share dialog
                }
                return;
            }

            const btn = event.target.closest("[data-local-delete-recipe]");
            if (!btn) return;
            const id = btn.dataset.localDeleteRecipe;
            const title = btn.dataset.recipeTitle || "this recipe";
            if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

            const updated = readCustomRecipes().filter((r) => r.id !== id);
            writeCustomRecipes(updated);
            refreshLocalRecipes();
        });

        if (statusFilter) statusFilter.addEventListener("change", renderLocal);
        refreshLocalRecipes();
        return;
    }

    const ok = await RH.auth.requireAuth();
    if (!ok) return;

    let allRecipes = [];
    let likedIds = new Set();

    async function loadMyRecipes() {
        grid.innerHTML = RH.renderSkeletonCards(3);
        try {
            if (RH.auth.isLoggedIn()) {
                likedIds = await RH.recipes.getUserLikedIds(RH.auth.user.id);
            }
            const { data, error } = await RH.supabase
                .from("recipes")
                .select(`
                    id, title, description, category, difficulty, prep_time, cook_time,
                    image_url, image_path, status, is_featured, created_at,
                    profiles!recipes_user_id_fkey ( id, username, full_name, avatar_url ),
                    likes ( count ),
                    comments ( count )
                `)
                .eq("user_id", RH.auth.user.id)
                .order("created_at", { ascending: false });

            if (error) throw error;
            allRecipes = data || [];

            const published = allRecipes.filter((r) => r.status === "published").length;
            const drafts = allRecipes.filter((r) => r.status === "draft").length;
            const totalLikes = allRecipes.reduce((acc, r) => acc + RH.extractCount(r.likes), 0);

            if (countPublished) countPublished.textContent = String(published);
            if (countDrafts) countDrafts.textContent = String(drafts);
            if (countLikes) countLikes.textContent = String(totalLikes);

            render();
        } catch (err) {
            grid.innerHTML = `
                <div class="empty-state" style="grid-column:1 / -1;">
                    <div class="empty-icon"><svg class="ui-icon ui-icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg></div>
                    <h3>Could Not Load Your Recipes</h3>
                    <p>${RH.escapeHtml(err.message)}</p>
                </div>`;
        }
    }

    function render() {
        const filter = statusFilter.value;
        const list = filter === "all" ? allRecipes : allRecipes.filter((r) => r.status === filter);

        if (list.length === 0) {
            grid.innerHTML = `
                <div class="empty-state" style="grid-column:1 / -1;">
                    <div class="empty-icon"><svg class="ui-icon ui-icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"></path><line x1="6" x2="18" y1="17" y2="17"></line></svg></div>
                    <h3>${allRecipes.length === 0 ? "You Haven't Shared Any Recipes Yet" : "No Recipes in This Status"}</h3>
                    <p>${allRecipes.length === 0 ? "Share your favorite homemade dish with our growing community of food lovers!" : "Try selecting a different status filter above."}</p>
                    <a href="./create-recipe.html" class="btn btn-primary">+ Create Your First Recipe</a>
                </div>`;
            return;
        }

        grid.innerHTML = list
            .map((r) => RH.recipes.renderCard(r, { likedIds, showStatus: true, showOwnerActions: true }))
            .join("");

        RH.recipes.bindCardLikeButtons(grid);

        grid.querySelectorAll("[data-delete-recipe]").forEach((btn) => {
            btn.addEventListener("click", async () => {
                const id = btn.dataset.deleteRecipe;
                const title = btn.dataset.recipeTitle;
                const confirmed = await RH.confirmModal({
                    title: "Delete Recipe",
                    message: `Are you sure you want to delete "${title}"? This action cannot be undone.`,
                    confirmText: "Delete",
                    danger: true,
                });
                if (!confirmed) return;

                try {
                    const target = allRecipes.find((r) => r.id === id);
                    const { error } = await RH.supabase.from("recipes").delete().eq("id", id);
                    if (error) throw error;
                    if (target && target.image_path) {
                        await RH.storage.removeFile(
                            (cfg.STORAGE_BUCKETS && cfg.STORAGE_BUCKETS.RECIPES) || "recipe-images",
                            target.image_path
                        );
                    }
                    RH.showToast("Recipe deleted.", "success");
                    await loadMyRecipes();
                } catch (err) {
                    RH.showToast(err.message || "Could not delete recipe.", "error");
                }
            });
        });
    }

    statusFilter.addEventListener("change", render);
    await loadMyRecipes();
});
