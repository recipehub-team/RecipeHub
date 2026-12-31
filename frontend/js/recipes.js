// Recipe cards and likes
(() => {
    const RH = window.RecipeHub;
    const esc = RH.escapeHtml;

    RH.recipes = {
        async getUserLikedIds(userId) {
            const { data } = await RH.supabase.from("likes").select("recipe_id").eq("user_id", userId);
            return new Set((data || []).map((row) => row.recipe_id));
        },
        // Returns true (liked), false (unliked) or null (nothing changed)
        async toggleLike(recipeId, button) {
            if (!RH.auth.isLoggedIn()) {
                RH.showToast("Please log in to like recipes.", "info");
                return null;
            }
            const row = { recipe_id: recipeId, user_id: RH.auth.user.id };
            button.disabled = true;
            const found = await RH.supabase.from("likes").select("id").match(row).maybeSingle();
            const result = found.data
                ? await RH.supabase.from("likes").delete().match(row)
                : await RH.supabase.from("likes").insert(row);
            button.disabled = false;
            if (result.error) {
                RH.showToast(result.error.message, "error");
                return null;
            }
            return !found.data;
        },
        renderCard(r, { likedIds = new Set(), showStatus = false, showOwnerActions = false } = {}) {
            const url = `./recipes.ditail.html?id=${encodeURIComponent(r.id)}`;
            const image = RH.safeUrl(r.image_url) || r.image_url || RH.PLACEHOLDER_RECIPE_IMAGE;
            const owner = showOwnerActions ? `
                <div class="recipe-card-owner-btns">
                    <a class="btn btn-outline" href="./create-recipe.html?id=${encodeURIComponent(r.id)}">Edit</a>
                    <button class="btn btn-outline" data-delete-recipe="${esc(r.id)}" data-recipe-title="${esc(r.title)}">Delete</button>
                </div>` : "";
            return `
                <article class="recipe-card">
                    <div class="recipe-card-media">
                        <a href="${url}" class="recipe-card-media-link"><img src="${esc(image)}" alt="${esc(r.title)}"></a>
                        <span class="recipe-card-badge">${esc(r.category)}</span>
                    </div>
                    <div class="recipe-card-body">
                        <span class="badge ${RH.difficultyBadgeClass(r.difficulty)}">${esc(r.difficulty)}</span>
                        ${showStatus ? `<span class="badge">${esc(r.status)}</span>` : ""}
                        <h3 class="recipe-card-title"><a href="${url}">${esc(r.title)}</a></h3>
                        <p class="recipe-card-desc">${esc(r.description)}</p>
                        <div class="recipe-card-meta"><span>${RH.formatDuration((r.prep_time || 0) + (r.cook_time || 0))}</span></div>
                        <button class="like-pill-btn ${likedIds.has(r.id) ? "liked" : ""}" data-like-id="${esc(r.id)}">
                            ♥ <span>${RH.extractCount(r.likes)}</span>
                        </button>
                        ${owner}
                    </div>
                </article>`;
        },
        bindCardLikeButtons(container) {
            container.querySelectorAll("[data-like-id]").forEach((button) => {
                button.addEventListener("click", async (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    const liked = await RH.recipes.toggleLike(button.dataset.likeId, button);
                    if (liked === null) return;
                    button.classList.toggle("liked", liked);
                    const count = button.querySelector("span");
                    count.textContent = Number(count.textContent) + (liked ? 1 : -1);
                });
            });
        },
    };
})();
