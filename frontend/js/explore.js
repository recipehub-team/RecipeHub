/* ============================================================
   Chom-En / RecipeHub - Explore Recipes Page Logic (explore.js)
   Live search, category filter, difficulty filter, sorting, and likes.
   Works with live Supabase when configured, or standalone local data.
   ============================================================ */

document.addEventListener("DOMContentLoaded", async () => {
    const D = window.ChomEnData;
    const RH = window.RecipeHub;
    const cfg = window.RECIPEHUB_CONFIG || {};
    const useSupabase = Boolean(RH && typeof RH.isConfigured === "function" && RH.isConfigured());

    if (D && typeof D.initMobileNav === "function") D.initMobileNav();

    const searchInput = document.getElementById("exploreSearch");
    const categorySelect = document.getElementById("exploreCategory");
    const difficultySelect = document.getElementById("exploreDifficulty");
    const sortSelect = document.getElementById("exploreSort");
    const resetBtn = document.getElementById("exploreResetBtn");
    const chipContainer = document.getElementById("exploreCategoryChips");
    const grid = document.getElementById("exploreGrid");
    const countLabel = document.getElementById("exploreCount");
    const activeFiltersLabel = document.getElementById("exploreActiveFilters");
    const setupSlot = document.getElementById("exploreSetupNotice");

    const escapeHtml = D ? D.escapeHtml : (v) => String(v ?? "");
    const formatDuration = D ? D.formatDuration : (m) => `${Number(m) || 0} mins`;
    const difficultyBadgeClass = D ? D.difficultyBadgeClass : () => "badge-gold";
    const debounce = D ? D.debounce : (fn) => fn;
    const showToast = D ? D.showToast : () => {};

    const ICONS = {
        timer: `<svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="10" x2="14" y1="2" y2="2"></line><line x1="12" x2="15" y1="14" y2="11"></line><circle cx="12" cy="14" r="8"></circle></svg>`,
        star: `<svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
        heartOutline: `<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>`,
        heartFilled: `<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>`,
        searchLg: `<svg class="ui-icon ui-icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>`,
        alertLg: `<svg class="ui-icon ui-icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>`,
    };

    const params = new URLSearchParams(window.location.search);
    const initQ = params.get("q") || "";
    const initCat = params.get("category") || "";
    const initDiff = params.get("difficulty") || "";
    const initSort = params.get("sort") || "newest";

    function syncUrl(q, category, difficulty, sort) {
        const urlParams = new URLSearchParams();
        if (q) urlParams.set("q", q);
        if (category) urlParams.set("category", category);
        if (difficulty) urlParams.set("difficulty", difficulty);
        if (sort && sort !== "newest") urlParams.set("sort", sort);
        const newUrl = urlParams.toString()
            ? `${window.location.pathname}?${urlParams.toString()}`
            : window.location.pathname;
        window.history.replaceState({}, "", newUrl);
    }

    function updateActiveSummary(q, category, difficulty) {
        if (!activeFiltersLabel) return;
        const parts = [];
        if (q) parts.push(`"${q}"`);
        if (category) parts.push(category);
        if (difficulty) parts.push(difficulty);
        activeFiltersLabel.textContent = parts.length ? `Filtered by: ${parts.join(" · ")}` : "";
    }

    // ------------------------------------------------------------
    // LIVE SUPABASE MODE (when backend config is present)
    // ------------------------------------------------------------
    if (useSupabase) {
        await RH.auth.init();

        const cats = Array.isArray(cfg.CATEGORIES) ? cfg.CATEGORIES : [];
        cats.forEach((cat) => {
            const opt = document.createElement("option");
            opt.value = cat;
            opt.textContent = cat;
            categorySelect.appendChild(opt);
        });

        searchInput.value = initQ;
        categorySelect.value = initCat;
        difficultySelect.value = initDiff;
        sortSelect.value = initSort;

        function renderSupabaseChips() {
            const current = categorySelect.value;
            const list = ["", ...cats];
            chipContainer.innerHTML = list
                .map(
                    (cat) => `
                    <button type="button" class="category-chip ${current === cat ? "active" : ""}" data-cat="${escapeHtml(cat)}">
                        ${cat ? escapeHtml(cat) : "All Recipes"}
                    </button>`
                )
                .join("");

            chipContainer.querySelectorAll("[data-cat]").forEach((btn) => {
                btn.addEventListener("click", () => {
                    categorySelect.value = btn.dataset.cat;
                    renderSupabaseChips();
                    loadSupabaseRecipes();
                });
            });
        }

        let likedIds = new Set();
        if (RH.auth.isLoggedIn()) {
            likedIds = await RH.recipes.getUserLikedIds(RH.auth.user.id);
        }

        async function loadSupabaseRecipes() {
            const q = searchInput.value.trim();
            const category = categorySelect.value;
            const difficulty = difficultySelect.value;
            const sort = sortSelect.value;

            syncUrl(q, category, difficulty, sort);
            updateActiveSummary(q, category, difficulty);
            grid.innerHTML = RH.renderSkeletonCards(6);

            try {
                let query = RH.supabase
                    .from("recipes")
                    .select(`
                        id, title, description, category, difficulty, prep_time, cook_time,
                        image_url, status, is_featured, created_at,
                        profiles!recipes_user_id_fkey ( id, username, full_name, avatar_url ),
                        likes ( count ),
                        comments ( count )
                    `)
                    .eq("status", "published");

                if (category) query = query.eq("category", category);
                if (difficulty) query = query.eq("difficulty", difficulty);
                if (q) {
                    const safeQ = q.replace(/[%_.,()]/g, " ").trim();
                    if (safeQ) {
                        const found = await RH.supabase.rpc("search_by_ingredient", { term: safeQ });
                        if (found.error) throw found.error;
                        const filters = ["title", "description", "category"].map((col) => `${col}.ilike.%${safeQ}%`);
                        if (found.data.length) filters.push(`id.in.(${found.data.map((r) => r.id).join(",")})`);
                        query = query.or(filters.join(","));
                    }
                }

                query = query.order("created_at", { ascending: sort === "oldest" });

                const { data, error } = await query;
                if (error) throw error;

                let results = data || [];
                if (sort === "popular") {
                    results.sort((a, b) => RH.extractCount(b.likes) - RH.extractCount(a.likes));
                } else if (sort === "fastest") {
                    results.sort(
                        (a, b) =>
                            (Number(a.prep_time) + Number(a.cook_time)) -
                            (Number(b.prep_time) + Number(b.cook_time))
                    );
                }

                countLabel.textContent = `Showing ${results.length} recipe${results.length === 1 ? "" : "s"}`;

                if (!results.length) {
                    grid.innerHTML = `
                        <div class="empty-state" style="grid-column:1 / -1;">
                            <div class="empty-icon">${ICONS.searchLg}</div>
                            <h3>No Matching Recipes Found</h3>
                            <p>Try adjusting your search keywords or clearing your filters.</p>
                            <button type="button" class="btn btn-outline btn-sm" id="emptyResetBtn">Clear Filters</button>
                        </div>`;
                    const emptyReset = document.getElementById("emptyResetBtn");
                    if (emptyReset) emptyReset.addEventListener("click", resetSupabase);
                    return;
                }

                grid.innerHTML = results.map((r) => RH.recipes.renderCard(r, { likedIds })).join("");
                RH.recipes.bindCardLikeButtons(grid);
            } catch (err) {
                console.error("Explore load error:", err);
                countLabel.textContent = "Error loading recipes";
                grid.innerHTML = `
                    <div class="empty-state" style="grid-column:1 / -1;">
                        <div class="empty-icon">${ICONS.alertLg}</div>
                        <h3>Failed to Load Recipes</h3>
                        <p>${escapeHtml(err.message || "Unexpected database error.")}</p>
                    </div>`;
            }
        }

        function resetSupabase() {
            searchInput.value = "";
            categorySelect.value = "";
            difficultySelect.value = "";
            sortSelect.value = "newest";
            renderSupabaseChips();
            loadSupabaseRecipes();
        }

        renderSupabaseChips();
        searchInput.addEventListener("input", debounce(loadSupabaseRecipes, 280));
        categorySelect.addEventListener("change", () => {
            renderSupabaseChips();
            loadSupabaseRecipes();
        });
        difficultySelect.addEventListener("change", loadSupabaseRecipes);
        sortSelect.addEventListener("change", loadSupabaseRecipes);
        resetBtn.addEventListener("click", resetSupabase);
        loadSupabaseRecipes();
        return;
    }

    // ------------------------------------------------------------
    // STANDALONE MODE (uses ChomEnData + localStorage custom recipes)
    // ------------------------------------------------------------
    if (!D) {
        countLabel.textContent = "0 recipes";
        grid.innerHTML = `
            <div class="empty-state" style="grid-column:1 / -1;">
                <div class="empty-icon">${ICONS.alertLg}</div>
                <h3>Recipe Data Unavailable</h3>
                <p>Could not load the recipe catalog script. Please refresh the page.</p>
            </div>`;
        return;
    }

    if (setupSlot) setupSlot.innerHTML = "";

    const allPublished = D.getPublishedRecipes();

    // Build category list from actual published recipes + defaults
    const categoryCounts = new Map();
    allPublished.forEach((r) => {
        const cat = r.category || "Other";
        categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
    });
    const availableCategories = Array.from(categoryCounts.keys());

    // Populate dropdown
    availableCategories.forEach((cat) => {
        const opt = document.createElement("option");
        opt.value = cat;
        opt.textContent = `${cat} (${categoryCounts.get(cat)})`;
        categorySelect.appendChild(opt);
    });

    // If URL passes a category that isn't present yet, add it gracefully so the select matches
    if (initCat && !availableCategories.includes(initCat)) {
        const opt = document.createElement("option");
        opt.value = initCat;
        opt.textContent = initCat;
        categorySelect.appendChild(opt);
    }

    searchInput.value = initQ;
    categorySelect.value = initCat;
    difficultySelect.value = initDiff;
    sortSelect.value = ["newest", "popular", "fastest", "oldest"].includes(initSort) ? initSort : "newest";

    function renderChips() {
        const current = categorySelect.value;
        const chipList = [{ key: "", label: `All Recipes (${allPublished.length})` }].concat(
            availableCategories.map((cat) => ({
                key: cat,
                label: `${cat} (${categoryCounts.get(cat)})`,
            }))
        );

        chipContainer.innerHTML = chipList
            .map(
                (item) => `
                <button type="button" class="category-chip ${current === item.key ? "active" : ""}" data-cat="${escapeHtml(item.key)}">
                    ${escapeHtml(item.label)}
                </button>`
            )
            .join("");

        chipContainer.querySelectorAll("[data-cat]").forEach((btn) => {
            btn.addEventListener("click", () => {
                categorySelect.value = btn.dataset.cat;
                renderChips();
                renderRecipes();
            });
        });
    }

    function matchesSearch(recipe, term) {
        if (!term) return true;
        const t = term.toLowerCase();
        const haystacks = [
            recipe.title,
            recipe.description,
            recipe.category,
            recipe.difficulty,
            recipe.author && recipe.author.name,
            Array.isArray(recipe.tags) ? recipe.tags.join(" ") : "",
            Array.isArray(recipe.ingredients)
                ? recipe.ingredients.map((i) => (typeof i === "string" ? i : i.item || "")).join(" ")
                : "",
        ];
        return haystacks.some((h) => String(h || "").toLowerCase().includes(t));
    }

    function renderCardHtml(recipe, likesMap, dislikesMap = {}) {
        const isLiked = Boolean(likesMap[recipe.id]);
        const isDisliked = Boolean(dislikesMap[recipe.id]);
        const likeCount = (Number(recipe.likes) || 0) + (isLiked ? 1 : 0);
        const totalTime = (Number(recipe.prep_time) || 0) + (Number(recipe.cook_time) || 0);
        const detailUrl = `./recipes.ditail.html?id=${encodeURIComponent(recipe.id)}`;
        const author = recipe.author || { name: "Home Cook", avatar: "./images/User.png" };
        const diffClass = difficultyBadgeClass(recipe.difficulty);

        return `
            <article class="recipe-card">
                <div class="recipe-card-media">
                    <a href="${detailUrl}" class="recipe-card-media-link">
                        <img src="${escapeHtml(recipe.image_url)}" alt="${escapeHtml(recipe.image_alt || recipe.title)}">
                    </a>
                    <span class="recipe-card-badge">${escapeHtml(recipe.category)}</span>
                    ${
                        recipe.is_featured
                            ? `<span class="recipe-card-featured">${ICONS.star} Popular</span>`
                            : recipe.isCustom
                                ? `<span class="recipe-card-featured" style="background:var(--green);">New</span>`
                                : ""
                    }
                </div>
                <div class="recipe-card-body">
                    <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;flex-wrap:wrap;">
                        <span class="badge ${diffClass}">${escapeHtml(recipe.difficulty)}</span>
                        ${
                            Array.isArray(recipe.tags) && recipe.tags.length
                                ? `<span class="detail-tag">${escapeHtml(recipe.tags[0])}</span>`
                                : ""
                        }
                    </div>
                    <h3 class="recipe-card-title">
                        <a href="${detailUrl}">${escapeHtml(recipe.title)}</a>
                    </h3>
                    <p class="recipe-card-desc">${escapeHtml(recipe.description)}</p>
                    <div class="recipe-card-meta">
                        <span>${ICONS.timer} ${escapeHtml(formatDuration(totalTime))}</span>
                        <span>• ${Number(recipe.servings) || 1} servings</span>
                    </div>
                    <div class="recipe-card-footer">
                        <a href="./profile.html?cook=${encodeURIComponent(author.name || "Home Cook")}" class="recipe-author" aria-label="View ${escapeHtml(author.name)}'s profile" title="View ${escapeHtml(author.name)}'s profile">
                            <img src="${escapeHtml(author.avatar || "./images/User.png")}" alt="${escapeHtml(author.name)}" class="recipe-author-avatar">
                            <span>${escapeHtml(author.name)}</span>
                        </a>
                        <div class="recipe-card-actions">
                            <button type="button" class="card-action-pill card-like-pill ${isLiked ? "active" : ""}" data-like-id="${escapeHtml(recipe.id)}" aria-pressed="${isLiked}" aria-label="Like ${escapeHtml(recipe.title)}" title="Like">
                                <svg class="card-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
                                </svg>
                                <span class="card-action-count" data-count>${likeCount}</span>
                            </button>
                            <button type="button" class="card-action-pill card-dislike-pill ${isDisliked ? "active" : ""}" data-dislike-id="${escapeHtml(recipe.id)}" aria-pressed="${isDisliked}" aria-label="Dislike ${escapeHtml(recipe.title)}" title="Heartbreak">
                                <svg class="card-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
                                    <path d="m12 13-1-1 2-2-3-3 2-2"></path>
                                </svg>
                            </button>
                            <button type="button" class="card-action-pill card-share-pill" data-share-id="${escapeHtml(recipe.id)}" aria-label="Share ${escapeHtml(recipe.title)}" title="Share">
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
                </div>
            </article>
        `;
    }

    function renderRecipes() {
        const q = searchInput.value.trim();
        const category = categorySelect.value;
        const difficulty = difficultySelect.value;
        const sort = sortSelect.value;
        const likesMap = D.getLikesMap();
        const dislikesMap = D.readJsonStorage("recipehub_detail_dislikes_v1", {});

        syncUrl(q, category, difficulty, sort);
        updateActiveSummary(q, category, difficulty);

        let results = allPublished.filter((recipe) => {
            if (category && recipe.category !== category) return false;
            if (difficulty && String(recipe.difficulty).toLowerCase() !== difficulty.toLowerCase()) return false;
            if (!matchesSearch(recipe, q)) return false;
            return true;
        });

        // Sort using stable order
        if (sort === "popular") {
            results.sort((a, b) => {
                const aLikes = (Number(a.likes) || 0) + (likesMap[a.id] ? 1 : 0);
                const bLikes = (Number(b.likes) || 0) + (likesMap[b.id] ? 1 : 0);
                return bLikes - aLikes;
            });
        } else if (sort === "fastest") {
            results.sort(
                (a, b) =>
                    ((Number(a.prep_time) || 0) + (Number(a.cook_time) || 0)) -
                    ((Number(b.prep_time) || 0) + (Number(b.cook_time) || 0))
            );
        } else if (sort === "oldest") {
            results.reverse();
        }

        countLabel.textContent = `Showing ${results.length} of ${allPublished.length} recipe${allPublished.length === 1 ? "" : "s"}`;

        if (!results.length) {
            grid.innerHTML = `
                <div class="empty-state" style="grid-column:1 / -1;">
                    <div class="empty-icon">${ICONS.searchLg}</div>
                    <h3>No Matching Recipes Found</h3>
                    <p>Try a different dish name, ingredient, or clear your active filters to see all recipes.</p>
                    <button type="button" class="btn btn-outline btn-sm" id="emptyResetBtn">Clear Filters</button>
                </div>`;
            const emptyReset = document.getElementById("emptyResetBtn");
            if (emptyReset) emptyReset.addEventListener("click", resetFilters);
            return;
        }

        grid.innerHTML = results.map((r) => renderCardHtml(r, likesMap, dislikesMap)).join("");

        function saveExploreSnapshot(recipe) {
            const snapshots = D.readJsonStorage("recipehub_reaction_recipes_v1", {});
            snapshots[recipe.id] = {
                id: recipe.id,
                title: recipe.title,
                image_url: recipe.image_url,
                category: recipe.category,
                description: recipe.description,
                href: `./recipes.ditail.html?id=${encodeURIComponent(recipe.id)}`,
            };
            D.writeJsonStorage("recipehub_reaction_recipes_v1", snapshots);
        }

        grid.querySelectorAll("[data-like-id]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                const id = btn.dataset.likeId;
                const recipe = allPublished.find((r) => r.id === id);
                if (!recipe) return;

                const likes = D.readJsonStorage("recipehub_detail_likes_v1", {});
                const dislikes = D.readJsonStorage("recipehub_detail_dislikes_v1", {});
                const isActive = !Boolean(likes[id]);

                if (isActive) {
                    likes[id] = true;
                    delete dislikes[id];
                    saveExploreSnapshot(recipe);
                } else {
                    delete likes[id];
                }

                D.writeJsonStorage("recipehub_detail_likes_v1", likes);
                D.writeJsonStorage("recipehub_detail_dislikes_v1", dislikes);

                const count = (Number(recipe.likes) || 0) + (isActive ? 1 : 0);
                btn.classList.toggle("active", isActive);
                btn.setAttribute("aria-pressed", String(isActive));
                const countEl = btn.querySelector("[data-count]");
                if (countEl) countEl.textContent = String(count);

                const actions = btn.closest(".recipe-card-actions");
                const dislikeBtn = actions ? actions.querySelector("[data-dislike-id]") : null;
                if (dislikeBtn && isActive) {
                    dislikeBtn.classList.remove("active");
                    dislikeBtn.setAttribute("aria-pressed", "false");
                }

                showToast(
                    isActive ? `Saved "${recipe.title}" to My Recipes!` : `Removed "${recipe.title}" from saved.`,
                    "success"
                );
            });
        });

        grid.querySelectorAll("[data-dislike-id]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                const id = btn.dataset.dislikeId;
                const recipe = allPublished.find((r) => r.id === id);
                if (!recipe) return;

                const likes = D.readJsonStorage("recipehub_detail_likes_v1", {});
                const dislikes = D.readJsonStorage("recipehub_detail_dislikes_v1", {});
                const isActive = !Boolean(dislikes[id]);

                if (isActive) {
                    dislikes[id] = true;
                    delete likes[id];
                    saveExploreSnapshot(recipe);
                } else {
                    delete dislikes[id];
                }

                D.writeJsonStorage("recipehub_detail_likes_v1", likes);
                D.writeJsonStorage("recipehub_detail_dislikes_v1", dislikes);

                btn.classList.toggle("active", isActive);
                btn.setAttribute("aria-pressed", String(isActive));

                const actions = btn.closest(".recipe-card-actions");
                const likeBtn = actions ? actions.querySelector("[data-like-id]") : null;
                if (likeBtn && isActive) {
                    likeBtn.classList.remove("active");
                    likeBtn.setAttribute("aria-pressed", "false");
                    const countEl = likeBtn.querySelector("[data-count]");
                    if (countEl) countEl.textContent = String(Number(recipe.likes) || 0);
                }

                showToast(
                    isActive ? `Added "${recipe.title}" to Disliked Recipes.` : `Removed dislike from "${recipe.title}".`,
                    "info"
                );
            });
        });

        grid.querySelectorAll("[data-share-id]").forEach((btn) => {
            btn.addEventListener("click", async (e) => {
                e.preventDefault();
                e.stopPropagation();
                const id = btn.dataset.shareId;
                const recipe = allPublished.find((r) => r.id === id);
                const card = btn.closest(".recipe-card");
                const titleLink = card ? card.querySelector(".recipe-card-title a") : null;
                const title = recipe ? recipe.title : "Chom-En Recipe";
                const url = titleLink ? titleLink.href : window.location.href;

                try {
                    if (navigator.share) {
                        await navigator.share({ title, url });
                    } else if (navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(url);
                        showToast("Recipe link copied to clipboard!", "success");
                    }
                    btn.classList.add("copied");
                    btn.setAttribute("title", "Link copied!");
                    setTimeout(() => {
                        btn.classList.remove("copied");
                        btn.setAttribute("title", "Share");
                    }, 1500);
                } catch (err) {
                    if (err && err.name !== "AbortError") {
                        console.warn("Could not share recipe:", err);
                    }
                }
            });
        });
    }

    function resetFilters() {
        searchInput.value = "";
        categorySelect.value = "";
        difficultySelect.value = "";
        sortSelect.value = "newest";
        renderChips();
        renderRecipes();
    }

    renderChips();
    renderRecipes();

    searchInput.addEventListener("input", debounce(renderRecipes, 220));
    categorySelect.addEventListener("change", () => {
        renderChips();
        renderRecipes();
    });
    difficultySelect.addEventListener("change", renderRecipes);
    sortSelect.addEventListener("change", renderRecipes);
    resetBtn.addEventListener("click", resetFilters);
});
