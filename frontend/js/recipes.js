// Recipe cards and likes
(() => {
    const RH = window.RecipeHub;
    const esc = RH.escapeHtml;
    const DISLIKES_KEY = "recipehub_detail_dislikes_v1";

    function readDislikes() {
        try {
            const raw = localStorage.getItem(DISLIKES_KEY);
            const parsed = raw ? JSON.parse(raw) : {};
            return parsed && typeof parsed === "object" ? parsed : {};
        } catch (_e) {
            return {};
        }
    }

    function writeDislikes(map) {
        try {
            localStorage.setItem(DISLIKES_KEY, JSON.stringify(map));
        } catch (_e) {
            // Ignore storage errors
        }
    }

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
            const isLiked = likedIds.has(r.id);
            const isDisliked = Boolean(readDislikes()[r.id]);
            const likeCount = RH.extractCount(r.likes);
            const totalTime = (Number(r.prep_time) || 0) + (Number(r.cook_time) || 0);
            const author = r.profiles || {};
            const authorId = author.id || r.user_id || "";
            const authorName = author.full_name || author.username || "Home Cook";
            const authorAvatar = RH.safeUrl(author.avatar_url) || "./images/profile.png";
            const authorHref = authorId
                ? `./profile.html?id=${encodeURIComponent(authorId)}`
                : `./profile.html?cook=${encodeURIComponent(authorName)}`;
            const safeId = esc(r.id);
            const safeTitle = esc(r.title);
            const owner = showOwnerActions ? `
                <div class="recipe-card-owner-btns" style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
                    <a class="btn btn-outline btn-sm" href="./create-recipe.html?id=${safeId}">Edit</a>
                    <button type="button" class="btn btn-outline btn-sm" style="color:var(--danger);border-color:var(--danger-soft);" data-delete-recipe="${safeId}" data-recipe-title="${safeTitle}">Delete</button>
                </div>` : "";
            return `
                <article class="recipe-card">
                    <div class="recipe-card-media">
                        <a href="${url}" class="recipe-card-media-link"><img src="${esc(image)}" alt="${safeTitle}"></a>
                        <span class="recipe-card-badge">${esc(r.category)}</span>
                        ${r.is_featured ? `<span class="recipe-card-featured"><svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg> Popular</span>` : ""}
                    </div>
                    <div class="recipe-card-body">
                        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
                            <span class="badge ${RH.difficultyBadgeClass(r.difficulty)}">${esc(r.difficulty)}</span>
                            ${showStatus ? `<span class="badge ${RH.statusBadgeClass(r.status)}">${esc(r.status)}</span>` : ""}
                        </div>
                        <h3 class="recipe-card-title"><a href="${url}">${safeTitle}</a></h3>
                        <p class="recipe-card-desc">${esc(r.description)}</p>
                        <div class="recipe-card-meta">
                            <span><svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="10" x2="14" y1="2" y2="2"></line><line x1="12" x2="15" y1="14" y2="11"></line><circle cx="12" cy="14" r="8"></circle></svg> ${RH.formatDuration(totalTime)}</span>
                            ${r.difficulty ? `<span>• ${esc(r.difficulty)}</span>` : ""}
                            ${r.servings ? `<span>• ${Number(r.servings) || 1} servings</span>` : ""}
                        </div>
                        <div class="recipe-card-footer">
                            <a href="${esc(authorHref)}" class="recipe-author" aria-label="View ${esc(authorName)}'s profile" title="View ${esc(authorName)}'s profile">
                                <img src="${esc(authorAvatar)}" alt="${esc(authorName)}" class="recipe-author-avatar">
                                <span>${esc(authorName)}</span>
                            </a>
                            <div class="recipe-card-actions" data-card-id="${safeId}">
                                <button type="button" class="card-action-pill card-like-pill${isLiked ? " active" : ""}" data-like-id="${safeId}" aria-label="Like ${safeTitle}" aria-pressed="${isLiked}" title="Like">
                                    <svg class="card-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
                                    </svg>
                                    <span class="card-action-count">${likeCount}</span>
                                </button>
                                <button type="button" class="card-action-pill card-dislike-pill${isDisliked ? " active" : ""}" data-dislike-id="${safeId}" aria-label="Heartbreak ${safeTitle}" aria-pressed="${isDisliked}" title="Heartbreak">
                                    <svg class="card-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
                                        <path d="m12 13-1-1 2-2-3-3 2-2"></path>
                                    </svg>
                                </button>
                                <button type="button" class="card-action-pill card-share-pill" data-share-id="${safeId}" aria-label="Share ${safeTitle}" title="Share">
                                    <svg class="card-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                        <circle cx="18" cy="5" r="3"></circle>
                                        <circle cx="6" cy="12" r="3"></circle>
                                        <circle cx="18" cy="19" r="3"></circle>
                                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
                                    </svg>
                                </button>
                            </div>
                        </div>
                        ${owner}
                    </div>
                </article>`;
        },
        bindCardLikeButtons(container) {
            if (!container) return;

            container.querySelectorAll("[data-like-id]").forEach((button) => {
                button.addEventListener("click", async (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    const recipeId = button.dataset.likeId;
                    const liked = await RH.recipes.toggleLike(recipeId, button);
                    if (liked === null) return;
                    button.classList.toggle("active", liked);
                    button.setAttribute("aria-pressed", String(liked));
                    const count = button.querySelector(".card-action-count");
                    if (count) {
                        count.textContent = String(Math.max(0, (parseInt(count.textContent, 10) || 0) + (liked ? 1 : -1)));
                    }
                    if (liked) {
                        const actions = button.closest(".recipe-card-actions");
                        const dislikeBtn = actions ? actions.querySelector("[data-dislike-id]") : null;
                        if (dislikeBtn) {
                            dislikeBtn.classList.remove("active");
                            dislikeBtn.setAttribute("aria-pressed", "false");
                        }
                        const dislikes = readDislikes();
                        if (dislikes[recipeId]) {
                            delete dislikes[recipeId];
                            writeDislikes(dislikes);
                        }
                    }
                });
            });

            container.querySelectorAll("[data-dislike-id]").forEach((button) => {
                button.addEventListener("click", async (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    const recipeId = button.dataset.dislikeId;
                    const dislikes = readDislikes();
                    const isActive = !Boolean(dislikes[recipeId]);
                    if (isActive) {
                        dislikes[recipeId] = true;
                    } else {
                        delete dislikes[recipeId];
                    }
                    writeDislikes(dislikes);
                    button.classList.toggle("active", isActive);
                    button.setAttribute("aria-pressed", String(isActive));

                    if (isActive) {
                        const actions = button.closest(".recipe-card-actions");
                        const likeBtn = actions ? actions.querySelector("[data-like-id]") : null;
                        if (likeBtn && likeBtn.classList.contains("active")) {
                            if (RH.auth.isLoggedIn()) {
                                const liked = await RH.recipes.toggleLike(recipeId, likeBtn);
                                if (liked === false) {
                                    likeBtn.classList.remove("active");
                                    likeBtn.setAttribute("aria-pressed", "false");
                                    const count = likeBtn.querySelector(".card-action-count");
                                    if (count) {
                                        count.textContent = String(Math.max(0, (parseInt(count.textContent, 10) || 0) - 1));
                                    }
                                }
                            } else {
                                likeBtn.classList.remove("active");
                                likeBtn.setAttribute("aria-pressed", "false");
                            }
                        }
                    }
                    RH.showToast(
                        isActive ? "Added to Disliked Recipes." : "Removed dislike.",
                        isActive ? "info" : "success"
                    );
                });
            });

            container.querySelectorAll("[data-share-id]").forEach((button) => {
                button.addEventListener("click", async (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    const card = button.closest(".recipe-card");
                    const titleLink = card ? card.querySelector(".recipe-card-title a") : null;
                    const title = titleLink ? titleLink.textContent.trim() : "Chom-En Recipe";
                    const url = titleLink
                        ? titleLink.href
                        : new URL(`./recipes.ditail.html?id=${encodeURIComponent(button.dataset.shareId)}`, window.location.href).href;

                    try {
                        if (navigator.share) {
                            await navigator.share({ title, url });
                        } else if (navigator.clipboard && navigator.clipboard.writeText) {
                            await navigator.clipboard.writeText(url);
                            RH.showToast("Recipe link copied to clipboard!", "success");
                        } else {
                            window.prompt("Copy this recipe link:", url);
                        }
                        button.classList.add("copied");
                        button.setAttribute("title", "Link copied!");
                        setTimeout(() => {
                            button.classList.remove("copied");
                            button.setAttribute("title", "Share");
                        }, 1500);
                    } catch (err) {
                        if (err && err.name !== "AbortError") {
                            console.warn("Could not share recipe:", err);
                        }
                    }
                });
            });
        },
    };
})();
