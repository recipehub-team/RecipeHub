/* ============================================================
   RecipeHub - Explore Recipes Page Logic (explore.js)
   Live search, category filter, difficulty filter, and sorting
   ============================================================ */

document.addEventListener("DOMContentLoaded", async () => {
    const RH = window.RecipeHub;
    const cfg = window.RECIPEHUB_CONFIG || {};
    await RH.auth.init();

    const searchInput = document.getElementById("exploreSearch");
    const categorySelect = document.getElementById("exploreCategory");
    const difficultySelect = document.getElementById("exploreDifficulty");
    const sortSelect = document.getElementById("exploreSort");
    const resetBtn = document.getElementById("exploreResetBtn");
    const chipContainer = document.getElementById("exploreCategoryChips");
    const grid = document.getElementById("exploreGrid");
    const countLabel = document.getElementById("exploreCount");
    const setupSlot = document.getElementById("exploreSetupNotice");

    // Populate category dropdown & chips
    if (Array.isArray(cfg.CATEGORIES)) {
        cfg.CATEGORIES.forEach((cat) => {
            const opt = document.createElement("option");
            opt.value = cat;
            opt.textContent = cat;
            categorySelect.appendChild(opt);
        });
    }

    // Apply initial URL query parameters
    const initQ = RH.getQueryParam("q") || "";
    const initCat = RH.getQueryParam("category") || "";
    const initDiff = RH.getQueryParam("difficulty") || "";
    const initSort = RH.getQueryParam("sort") || "newest";

    searchInput.value = initQ;
    categorySelect.value = initCat;
    difficultySelect.value = initDiff;
    sortSelect.value = initSort;

    function renderChips() {
        const current = categorySelect.value;
        const cats = ["", ...(cfg.CATEGORIES || [])];
        chipContainer.innerHTML = cats
            .map(
                (cat) => `
                <button type="button" class="category-chip ${current === cat ? "active" : ""}" data-cat="${RH.escapeHtml(cat)}">
                    ${cat ? RH.escapeHtml(cat) : "All Recipes"}
                </button>`
            )
            .join("");

        chipContainer.querySelectorAll("[data-cat]").forEach((btn) => {
            btn.addEventListener("click", () => {
                categorySelect.value = btn.dataset.cat;
                renderChips();
                loadRecipes();
            });
        });
    }

    renderChips();

    if (!RH.isConfigured()) {
        RH.renderSetupNotice(setupSlot);
        grid.innerHTML = `
            <div class="empty-state" style="grid-column:1 / -1;">
                <div class="empty-icon">🔌</div>
                <h3>Database Not Connected</h3>
                <p>Configure Supabase in <code>Frontend/js/config.js</code> to browse and search real community recipes.</p>
            </div>`;
        countLabel.textContent = "0 recipes";
        return;
    }

    let likedIds = new Set();
    if (RH.auth.isLoggedIn()) {
        likedIds = await RH.recipes.getUserLikedIds(RH.auth.user.id);
    }

    async function loadRecipes() {
        const q = searchInput.value.trim();
        const category = categorySelect.value;
        const difficulty = difficultySelect.value;
        const sort = sortSelect.value;

        // Sync URL cleanly for sharing links
        const urlParams = new URLSearchParams();
        if (q) urlParams.set("q", q);
        if (category) urlParams.set("category", category);
        if (difficulty) urlParams.set("difficulty", difficulty);
        if (sort && sort !== "newest") urlParams.set("sort", sort);
        const newUrl = urlParams.toString()
            ? `${window.location.pathname}?${urlParams.toString()}`
            : window.location.pathname;
        window.history.replaceState({}, "", newUrl);

        grid.innerHTML = RH.renderSkeletonCards(6);

        try {
            let query = RH.supabase
                .from("recipes")
                .select(`
                    id, title, description, category, difficulty, prep_time, cook_time,
                    image_url, status, is_featured, created_at,
                    profiles ( id, username, full_name, avatar_url ),
                    likes ( count ),
                    comments ( count )
                `)
                .eq("status", "published");

            if (category) query = query.eq("category", category);
            if (difficulty) query = query.eq("difficulty", difficulty);
            if (q) {
                const safeQ = q.replace(/[%_.,()]/g, " ").trim();
                if (safeQ) {
                    query = query.or(`title.ilike.%${safeQ}%,description.ilike.%${safeQ}%,category.ilike.%${safeQ}%`);
                }
            }

            if (sort === "oldest") {
                query = query.order("created_at", { ascending: true });
            } else {
                query = query.order("created_at", { ascending: false });
            }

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

            if (results.length === 0) {
                grid.innerHTML = `
                    <div class="empty-state" style="grid-column:1 / -1;">
                        <div class="empty-icon">🔍</div>
                        <h3>No Matching Recipes Found</h3>
                        <p>Try adjusting your search keywords or clearing your filters.</p>
                        <button type="button" class="btn btn-outline btn-sm" id="emptyResetBtn">Clear Filters</button>
                    </div>`;
                const emptyReset = document.getElementById("emptyResetBtn");
                if (emptyReset) emptyReset.addEventListener("click", resetFilters);
                return;
            }

            grid.innerHTML = results.map((r) => RH.recipes.renderCard(r, { likedIds })).join("");
            RH.recipes.bindCardLikeButtons(grid);
        } catch (err) {
            console.error("Explore load error:", err);
            countLabel.textContent = "Error loading recipes";
            grid.innerHTML = `
                <div class="empty-state" style="grid-column:1 / -1;">
                    <div class="empty-icon">⚠️</div>
                    <h3>Failed to Load Recipes</h3>
                    <p>${RH.escapeHtml(err.message || "Unexpected database error.")}</p>
                </div>`;
        }
    }

    function resetFilters() {
        searchInput.value = "";
        categorySelect.value = "";
        difficultySelect.value = "";
        sortSelect.value = "newest";
        renderChips();
        loadRecipes();
    }

    searchInput.addEventListener("input", RH.debounce(loadRecipes, 320));
    categorySelect.addEventListener("change", () => {
        renderChips();
        loadRecipes();
    });
    difficultySelect.addEventListener("change", loadRecipes);
    sortSelect.addEventListener("change", loadRecipes);
    resetBtn.addEventListener("click", resetFilters);

    loadRecipes();
});
