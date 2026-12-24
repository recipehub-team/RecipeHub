/* ============================================================
   RecipeHub - My Recipes Page Logic (my-recipes.js)
   ============================================================ */

document.addEventListener("DOMContentLoaded", async () => {
    const RH = window.RecipeHub;
    const cfg = window.RECIPEHUB_CONFIG || {};
    const ok = await RH.auth.requireAuth();
    if (!ok) return;

    const grid = document.getElementById("myRecipesGrid");
    const statusFilter = document.getElementById("myRecipesStatusFilter");
    const countPublished = document.getElementById("myCountPublished");
    const countDrafts = document.getElementById("myCountDrafts");
    const countLikes = document.getElementById("myCountLikes");

    let allRecipes = [];

    async function loadMyRecipes() {
        grid.innerHTML = RH.renderSkeletonCards(3);
        try {
            const { data, error } = await RH.supabase
                .from("recipes")
                .select(`
                    id, title, description, category, difficulty, prep_time, cook_time,
                    image_url, image_path, status, is_featured, created_at,
                    profiles ( id, username, full_name, avatar_url ),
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
                    <div class="empty-icon">⚠️</div>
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
                    <div class="empty-icon">👩‍🍳</div>
                    <h3>${allRecipes.length === 0 ? "You Haven't Shared Any Recipes Yet" : "No Recipes in This Status"}</h3>
                    <p>${allRecipes.length === 0 ? "Share your favorite homemade dish with our growing community of food lovers!" : "Try selecting a different status filter above."}</p>
                    <a href="./create-recipe.html" class="btn btn-primary">+ Create Your First Recipe</a>
                </div>`;
            return;
        }

        grid.innerHTML = list
            .map((r) => RH.recipes.renderCard(r, { showStatus: true, showOwnerActions: true }))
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
