/* ============================================================
   RecipeHub - Home Page Logic (home.js)
   Loads live public stats, category chips, and latest/popular recipes
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
    // Get the hamburger button and navigation elements
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    const navAuthSlot = document.getElementById("navAuthSlot");
    const mobileAuthSlot = document.getElementById("mobileAuthSlot");

    // Stop if elements are missing or already initialized
    if (!menuToggle || !navLinks || menuToggle.dataset.hamburgerReady) return;
    menuToggle.dataset.hamburgerReady = "true";

    // Copy Log in and Register buttons into the mobile menu
    if (navAuthSlot && mobileAuthSlot) {
        mobileAuthSlot.innerHTML = navAuthSlot.innerHTML;
    }

    // Helper function to open or close the hamburger menu
    function setMenuOpen(isOpen) {
        navLinks.classList.toggle("show", isOpen);
        menuToggle.classList.toggle("is-open", isOpen);
    }

    // Open or close when clicking the hamburger button
    menuToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = navLinks.classList.contains("show");
        setMenuOpen(!isOpen);
    });

    // Close menu when clicking outside the menu
    document.addEventListener("click", (event) => {
        const clickedInsideMenu = navLinks.contains(event.target);
        const clickedToggle = menuToggle.contains(event.target);

        if (!clickedInsideMenu && !clickedToggle) {
            setMenuOpen(false);
        }
    });
});

document.addEventListener("DOMContentLoaded", async () => {
    const RH = window.RecipeHub;
    const cfg = window.RECIPEHUB_CONFIG || {};
    await RH.auth.init();

    // Wire hero search form
    const searchForm = document.getElementById("heroSearchForm");
    const searchInput = document.getElementById("heroSearchInput");
    if (searchForm && searchInput) {
        searchForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const q = searchInput.value.trim();
            window.location.href = q
                ? `./explore_recipes.html?q=${encodeURIComponent(q)}`
                : "./explore_recipes.html";
        });
    }

    // Render category chips linking to the explore page
    const catContainer = document.getElementById("homeCategories");
    if (catContainer && Array.isArray(cfg.CATEGORIES)) {
        catContainer.innerHTML = cfg.CATEGORIES.map(
            (cat) => `
            <a href="./explore_recipes.html?category=${encodeURIComponent(cat)}" class="category-chip">
                ${RH.escapeHtml(cat)}
            </a>`
        ).join("");
    }

    const featuredGrid = document.getElementById("featuredRecipesGrid");
    const latestGrid = document.getElementById("latestRecipesGrid");
    const setupSlot = document.getElementById("homeSetupNotice");

    if (!RH.isConfigured()) {
        RH.renderSetupNotice(setupSlot);
        if (featuredGrid) {
            featuredGrid.innerHTML = `
                <div class="empty-state" style="grid-column:1 / -1;">
                    <div class="empty-icon">🍳</div>
                    <h3>Waiting for Supabase Connection</h3>
                    <p>Connect your database in <code>Frontend/js/config.js</code> to display live recipes shared by the community.</p>
                </div>`;
        }
        if (latestGrid) latestGrid.innerHTML = "";
        return;
    }

    if (featuredGrid) featuredGrid.innerHTML = RH.renderSkeletonCards(3);
    if (latestGrid) latestGrid.innerHTML = RH.renderSkeletonCards(3);

    // Load aggregate site stats via public SECURITY DEFINER RPC
    try {
        const { data: stats } = await RH.supabase.rpc("get_public_site_stats");
        if (stats) {
            const setStat = (id, val) => {
                const el = document.getElementById(id);
                if (el) el.textContent = String(val ?? 0);
            };
            setStat("statRecipes", stats.total_recipes);
            setStat("statUsers", stats.total_users);
            setStat("statComments", stats.total_comments);
        }
    } catch (err) {
        console.warn("Could not load site stats:", err);
    }

    try {
        const likedIds = RH.auth.isLoggedIn()
            ? await RH.recipes.getUserLikedIds(RH.auth.user.id)
            : new Set();

        const { data: recipes, error } = await RH.supabase
            .from("recipes")
            .select(`
                id, title, description, category, difficulty, prep_time, cook_time,
                image_url, status, is_featured, created_at,
                profiles ( id, username, full_name, avatar_url ),
                likes ( count ),
                comments ( count )
            `)
            .eq("status", "published")
            .order("created_at", { ascending: false })
            .limit(18);

        if (error) throw error;

        if (!recipes || recipes.length === 0) {
            const emptyHtml = `
                <div class="empty-state" style="grid-column:1 / -1;">
                    <div class="empty-icon">🥗</div>
                    <h3>No Recipes Published Yet</h3>
                    <p>Be the first home cook to share a delicious dish with the RecipeHub community!</p>
                    <a href="./create-recipe.html" class="btn btn-primary">Share the First Recipe</a>
                </div>`;
            if (featuredGrid) featuredGrid.innerHTML = emptyHtml;
            if (latestGrid) latestGrid.innerHTML = "";
            return;
        }

        // Popular: featured first, then most liked
        const popular = [...recipes]
            .sort((a, b) => {
                if (Boolean(b.is_featured) !== Boolean(a.is_featured)) {
                    return b.is_featured ? 1 : -1;
                }
                return RH.extractCount(b.likes) - RH.extractCount(a.likes);
            })
            .slice(0, 3);

        const latest = recipes.slice(0, 6);

        if (featuredGrid) {
            featuredGrid.innerHTML = popular
                .map((r) => RH.recipes.renderCard(r, { likedIds }))
                .join("");
            RH.recipes.bindCardLikeButtons(featuredGrid);
        }

        if (latestGrid) {
            latestGrid.innerHTML = latest
                .map((r) => RH.recipes.renderCard(r, { likedIds }))
                .join("");
            RH.recipes.bindCardLikeButtons(latestGrid);
        }
    } catch (err) {
        console.error("Home load error:", err);
        if (featuredGrid) {
            featuredGrid.innerHTML = `
                <div class="empty-state" style="grid-column:1 / -1;">
                    <div class="empty-icon">⚠️</div>
                    <h3>Could Not Load Recipes</h3>
                    <p>${RH.escapeHtml(err.message || "Please verify your Supabase SQL setup and try again.")}</p>
                </div>`;
        }
        if (latestGrid) latestGrid.innerHTML = "";
    }
});

document.addEventListener("DOMContentLoaded", () => {
    document.addEventListener("click", async (event) => {
        const btn = event.target.closest(".card-action-pill");
        if (!btn) return;

        const actions = btn.closest(".recipe-card-actions");
        const card = btn.closest(".recipe-card");

        if (btn.classList.contains("card-like-pill")) {
            const countEl = btn.querySelector(".card-action-count");
            const isActive = btn.classList.toggle("active");
            btn.setAttribute("aria-pressed", String(isActive));

            if (countEl) {
                const current = parseInt(countEl.textContent, 10) || 0;
                countEl.textContent = String(Math.max(0, current + (isActive ? 1 : -1)));
            }

            if (isActive && actions) {
                const dislikeBtn = actions.querySelector(".card-dislike-pill");
                if (dislikeBtn) {
                    dislikeBtn.classList.remove("active");
                    dislikeBtn.setAttribute("aria-pressed", "false");
                }
            }
            return;
        }

        if (btn.classList.contains("card-dislike-pill")) {
            const isActive = btn.classList.toggle("active");
            btn.setAttribute("aria-pressed", String(isActive));

            if (isActive && actions) {
                const likeBtn = actions.querySelector(".card-like-pill");
                if (likeBtn && likeBtn.classList.contains("active")) {
                    likeBtn.classList.remove("active");
                    likeBtn.setAttribute("aria-pressed", "false");
                    const countEl = likeBtn.querySelector(".card-action-count");
                    if (countEl) {
                        const current = parseInt(countEl.textContent, 10) || 0;
                        countEl.textContent = String(Math.max(0, current - 1));
                    }
                }
            }
            return;
        }

        if (btn.classList.contains("card-share-pill")) {
            const titleLink = card ? card.querySelector(".recipe-card-title a") : null;
            const title = titleLink ? titleLink.textContent.trim() : "RecipeHub Recipe";
            const url = titleLink ? titleLink.href : window.location.href;

            try {
                if (navigator.share) {
                    await navigator.share({ title, url });
                } else if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(url);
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
        }
    });
});
