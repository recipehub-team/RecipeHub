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

    // Wire hero search form (skip if live search already initialized)
    const searchForm = document.getElementById("heroSearchForm");
    const searchInput = document.getElementById("heroSearchInput");
    if (searchForm && searchInput && !searchForm.dataset.searchReady) {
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
                    <div class="empty-icon"><svg class="ui-icon ui-icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"></path><path d="M7 2v20"></path><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"></path></svg></div>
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
                profiles!recipes_user_id_fkey ( id, username, full_name, avatar_url ),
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
                    <div class="empty-icon"><svg class="ui-icon ui-icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8 16h16a10 10 0 0 0-8-16Z"></path><path d="M2 18h20"></path><path d="M12 2v2"></path></svg></div>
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
                    <div class="empty-icon"><svg class="ui-icon ui-icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg></div>
                    <h3>Could Not Load Recipes</h3>
                    <p>${RH.escapeHtml(err.message || "Please verify your Supabase SQL setup and try again.")}</p>
                </div>`;
        }
        if (latestGrid) latestGrid.innerHTML = "";
    }
});

document.addEventListener("DOMContentLoaded", () => {
    if (window.RecipeHub && typeof window.RecipeHub.isConfigured === "function" && window.RecipeHub.isConfigured()) {
        return;
    }

    const LIKES_KEY = "recipehub_detail_likes_v1";
    const DISLIKES_KEY = "recipehub_detail_dislikes_v1";
    const REACTION_RECIPES_KEY = "recipehub_reaction_recipes_v1";

    function readMap(key) {
        try {
            const raw = localStorage.getItem(key);
            const parsed = raw ? JSON.parse(raw) : {};
            return parsed && typeof parsed === "object" ? parsed : {};
        } catch (_e) {
            return {};
        }
    }

    function writeMap(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (_e) {
            // Ignore storage errors
        }
    }

    function getRecipeIdFromCard(card) {
        if (!card) return "";
        const link = card.querySelector(".recipe-card-title a, .recipe-card-media-link, .recipe-card-view-link");
        if (!link) return "";
        try {
            const url = new URL(link.getAttribute("href"), window.location.href);
            return url.searchParams.get("id") || "";
        } catch (_e) {
            return "";
        }
    }

    function snapshotCard(card, id) {
        const titleLink = card.querySelector(".recipe-card-title a");
        const imgEl = card.querySelector(".recipe-card-media img");
        const badgeEl = card.querySelector(".recipe-card-badge");
        const descEl = card.querySelector(".recipe-card-desc");
        const metaText = Array.from(card.querySelectorAll(".recipe-card-meta span"))
            .map((s) => s.textContent.trim())
            .join(" ");
        return {
            id,
            title: titleLink ? titleLink.textContent.trim() : id,
            image_url: imgEl ? imgEl.getAttribute("src") : "./images/dish-amok.jpg",
            category: badgeEl ? badgeEl.textContent.trim() : "Recipe",
            description: descEl ? descEl.textContent.trim() : "",
            metaText,
            href: titleLink ? titleLink.getAttribute("href") : `./recipes.ditail.html?id=${encodeURIComponent(id)}`,
        };
    }

    // Restore saved Like / Dislike states on Home cards when page loads
    const savedLikes = readMap(LIKES_KEY);
    const savedDislikes = readMap(DISLIKES_KEY);
    document.querySelectorAll(".recipe-card").forEach((card) => {
        const id = getRecipeIdFromCard(card);
        if (!id) return;
        const likeBtn = card.querySelector(".card-like-pill");
        const dislikeBtn = card.querySelector(".card-dislike-pill");
        if (savedLikes[id] && likeBtn) {
            likeBtn.classList.add("active");
            likeBtn.setAttribute("aria-pressed", "true");
            const countEl = likeBtn.querySelector(".card-action-count");
            if (countEl) {
                const current = parseInt(countEl.textContent, 10) || 0;
                countEl.textContent = String(current + 1);
            }
        }
        if (savedDislikes[id] && dislikeBtn) {
            dislikeBtn.classList.add("active");
            dislikeBtn.setAttribute("aria-pressed", "true");
        }
    });

    document.addEventListener("click", async (event) => {
        const btn = event.target.closest(".card-action-pill");
        if (!btn) return;

        const actions = btn.closest(".recipe-card-actions");
        const card = btn.closest(".recipe-card");
        const recipeId = getRecipeIdFromCard(card);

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

            // Persist like (and clear dislike) to localStorage so My Recipes reflects it
            if (recipeId) {
                const likesMap = readMap(LIKES_KEY);
                const dislikesMap = readMap(DISLIKES_KEY);
                const snapshots = readMap(REACTION_RECIPES_KEY);
                if (isActive) {
                    likesMap[recipeId] = true;
                    delete dislikesMap[recipeId];
                    snapshots[recipeId] = snapshotCard(card, recipeId);
                } else {
                    delete likesMap[recipeId];
                }
                writeMap(LIKES_KEY, likesMap);
                writeMap(DISLIKES_KEY, dislikesMap);
                writeMap(REACTION_RECIPES_KEY, snapshots);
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

            // Persist dislike (and clear like) to localStorage so My Recipes reflects it
            if (recipeId) {
                const likesMap = readMap(LIKES_KEY);
                const dislikesMap = readMap(DISLIKES_KEY);
                const snapshots = readMap(REACTION_RECIPES_KEY);
                if (isActive) {
                    dislikesMap[recipeId] = true;
                    delete likesMap[recipeId];
                    snapshots[recipeId] = snapshotCard(card, recipeId);
                } else {
                    delete dislikesMap[recipeId];
                }
                writeMap(LIKES_KEY, likesMap);
                writeMap(DISLIKES_KEY, dislikesMap);
                writeMap(REACTION_RECIPES_KEY, snapshots);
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

document.addEventListener("DOMContentLoaded", () => {
    const wrap = document.getElementById("heroSearchWrap");
    const form = document.getElementById("heroSearchForm");
    const input = document.getElementById("heroSearchInput");
    const dropdown = document.getElementById("heroSearchResults");
    if (!wrap || !form || !input || !dropdown) return;

    form.dataset.searchReady = "true";

    const D = window.ChomEnData;
    const escapeHtml = D && typeof D.escapeHtml === "function"
        ? D.escapeHtml
        : (v) => String(v ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

    const formatDuration = D && typeof D.formatDuration === "function"
        ? D.formatDuration
        : (mins) => `${Number(mins) || 0} mins`;

    function getCatalog() {
        if (D && typeof D.getPublishedRecipes === "function") {
            return D.getPublishedRecipes();
        }
        return [];
    }

    function highlightText(text, query) {
        const safeStr = String(text ?? "");
        const trimmed = query.trim();
        if (!trimmed) return escapeHtml(safeStr);

        const lower = safeStr.toLowerCase();
        const needle = trimmed.toLowerCase();
        let index = lower.indexOf(needle);
        if (index === -1) return escapeHtml(safeStr);

        let result = "";
        let last = 0;
        while (index !== -1) {
            result += escapeHtml(safeStr.slice(last, index));
            result += `<mark class="search-highlight">${escapeHtml(safeStr.slice(index, index + needle.length))}</mark>`;
            last = index + needle.length;
            index = lower.indexOf(needle, last);
        }
        result += escapeHtml(safeStr.slice(last));
        return result;
    }

    function getMatchReason(recipe, q) {
        const needle = q.toLowerCase();
        if (String(recipe.title || "").toLowerCase().includes(needle)) return "";
        if (String(recipe.category || "").toLowerCase().includes(needle)) {
            return `Category: ${recipe.category}`;
        }
        if (Array.isArray(recipe.tags)) {
            const tag = recipe.tags.find((t) => String(t).toLowerCase().includes(needle));
            if (tag) return `Flavor/Tag: ${tag}`;
        }
        if (Array.isArray(recipe.ingredients)) {
            const ing = recipe.ingredients.find((i) => {
                const name = typeof i === "string" ? i : i && i.item ? i.item : "";
                return name.toLowerCase().includes(needle);
            });
            if (ing) {
                const name = typeof ing === "string" ? ing : ing.item;
                return `Ingredient: ${name}`;
            }
        }
        if (recipe.author && String(recipe.author.name || "").toLowerCase().includes(needle)) {
            return `By ${recipe.author.name}`;
        }
        return "";
    }

    function matchesRecipe(recipe, q) {
        const needle = q.toLowerCase();
        const haystacks = [
            recipe.title,
            recipe.description,
            recipe.category,
            recipe.difficulty,
            recipe.author && recipe.author.name,
            Array.isArray(recipe.tags) ? recipe.tags.join(" ") : "",
            Array.isArray(recipe.ingredients)
                ? recipe.ingredients.map((i) => (typeof i === "string" ? i : i && i.item ? i.item : "")).join(" ")
                : "",
        ];
        return haystacks.some((h) => String(h || "").toLowerCase().includes(needle));
    }

    let activeIndex = -1;

    function getNavigableItems() {
        return Array.from(dropdown.querySelectorAll("[data-search-option]"));
    }

    function setActiveIndex(nextIndex) {
        const items = getNavigableItems();
        items.forEach((el) => el.classList.remove("is-active"));
        if (!items.length || nextIndex < 0) {
            activeIndex = -1;
            return;
        }
        activeIndex = (nextIndex + items.length) % items.length;
        const target = items[activeIndex];
        target.classList.add("is-active");
        target.scrollIntoView({ block: "nearest" });
    }

    function openDropdown() {
        dropdown.hidden = false;
        input.setAttribute("aria-expanded", "true");
    }

    function closeDropdown() {
        dropdown.hidden = true;
        input.setAttribute("aria-expanded", "false");
        activeIndex = -1;
    }

    function renderRecipeRow(recipe, query) {
        const totalTime = (Number(recipe.prep_time) || 0) + (Number(recipe.cook_time) || 0);
        const detailUrl = `./recipes.ditail.html?id=${encodeURIComponent(recipe.id)}`;
        const reason = query ? getMatchReason(recipe, query) : "";
        const metaParts = [recipe.category, formatDuration(totalTime), recipe.difficulty].filter(Boolean);
        const metaHtml = reason
            ? `${escapeHtml(metaParts.join(" · "))} · ${highlightText(reason, query)}`
            : escapeHtml(metaParts.join(" · "));

        return `
            <a href="${detailUrl}" class="search-result-item" role="option" data-search-option>
                <img src="${escapeHtml(recipe.image_url)}" alt="${escapeHtml(recipe.title)}" class="search-result-thumb">
                <div class="search-result-info">
                    <span class="search-result-title">${highlightText(recipe.title, query)}</span>
                    <span class="search-result-meta">${metaHtml}</span>
                </div>
                <span class="search-result-arrow" aria-hidden="true">→</span>
            </a>`;
    }

    function renderResults(rawQuery) {
        const query = rawQuery.trim();
        const recipes = getCatalog();
        activeIndex = -1;

        if (!query) {
            dropdown.innerHTML = "";
            closeDropdown();
            return;
        }

        if (!recipes.length) {
            dropdown.innerHTML = `
                <div class="search-dropdown-empty">
                    <strong>Press Enter to search recipes</strong>
                    Find dishes, categories, and flavors on the Explore page.
                </div>
                <a href="./explore_recipes.html?q=${encodeURIComponent(query)}"
                   class="search-dropdown-footer" data-search-option>
                    <span>Explore all recipes</span>
                    <span aria-hidden="true">→</span>
                </a>`;
            openDropdown();
            return;
        }

        const categories = Array.from(new Set(recipes.map((r) => r.category).filter(Boolean)));

        const qLower = query.toLowerCase();
        const matchedCategories = categories.filter((c) => c.toLowerCase().includes(qLower));
        const matchedRecipes = recipes
            .filter((r) => matchesRecipe(r, query))
            .sort((a, b) => {
                const aTitle = String(a.title || "").toLowerCase().startsWith(qLower) ? 1 : 0;
                const bTitle = String(b.title || "").toLowerCase().startsWith(qLower) ? 1 : 0;
                if (aTitle !== bTitle) return bTitle - aTitle;
                const aHas = String(a.title || "").toLowerCase().includes(qLower) ? 1 : 0;
                const bHas = String(b.title || "").toLowerCase().includes(qLower) ? 1 : 0;
                if (aHas !== bHas) return bHas - aHas;
                return (Number(b.likes) || 0) - (Number(a.likes) || 0);
            });

        if (!matchedCategories.length && !matchedRecipes.length) {
            dropdown.innerHTML = `
                <div class="search-dropdown-empty">
                    <strong>No matches for "${escapeHtml(query)}"</strong>
                    Try searching for Khmer, salmon, garlic, curry, or mango.
                </div>
                <a href="./explore_recipes.html" class="search-dropdown-footer" data-search-option>
                    <span>Browse all recipes</span>
                    <span aria-hidden="true">→</span>
                </a>`;
            openDropdown();
            return;
        }

        const visibleRecipes = matchedRecipes.slice(0, 5);
        const catSection = matchedCategories.length
            ? `
                <div class="search-dropdown-section">
                    <div class="search-dropdown-label"><span>Categories</span></div>
                    <div class="search-dropdown-chips">
                        ${matchedCategories.map((cat) => `
                            <a href="./explore_recipes.html?category=${encodeURIComponent(cat)}"
                               class="search-dropdown-chip" data-search-option>
                                ${highlightText(cat, query)}
                            </a>`).join("")}
                    </div>
                </div>`
            : "";

        const recipeSection = visibleRecipes.length
            ? `
                <div class="search-dropdown-section">
                    <div class="search-dropdown-label">
                        <span>Matching Recipes</span>
                        <span>${matchedRecipes.length} found</span>
                    </div>
                </div>
                <div class="search-result-list">
                    ${visibleRecipes.map((r) => renderRecipeRow(r, query)).join("")}
                </div>`
            : "";

        const footerUrl = `./explore_recipes.html?q=${encodeURIComponent(query)}`;
        const footerLabel = matchedRecipes.length
            ? `See all ${matchedRecipes.length} result${matchedRecipes.length === 1 ? "" : "s"} for "${escapeHtml(query)}"`
            : `Search "${escapeHtml(query)}" on Explore`;

        dropdown.innerHTML = `
            ${catSection}
            ${recipeSection}
            <a href="${footerUrl}" class="search-dropdown-footer" data-search-option>
                <span>${footerLabel}</span>
                <span aria-hidden="true">→</span>
            </a>`;
        openDropdown();
    }

    input.addEventListener("focus", () => {
        if (input.value.trim()) {
            renderResults(input.value);
        }
    });

    input.addEventListener("input", () => {
        renderResults(input.value);
    });

    input.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            if (!input.value.trim()) return;
            event.preventDefault();
            if (dropdown.hidden) {
                renderResults(input.value);
            }
            setActiveIndex(activeIndex + (event.key === "ArrowDown" ? 1 : -1));
        } else if (event.key === "Escape") {
            closeDropdown();
            input.blur();
        }
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const items = getNavigableItems();
        if (!dropdown.hidden && activeIndex >= 0 && items[activeIndex]) {
            window.location.href = items[activeIndex].href;
            return;
        }
        const q = input.value.trim();
        if (!q) {
            window.location.href = "./explore_recipes.html";
            return;
        }

        const recipes = getCatalog();
        const qLower = q.toLowerCase();
        const matchedRecipes = recipes.filter((r) => matchesRecipe(r, q));
        const exactTitle = matchedRecipes.find((r) => String(r.title || "").toLowerCase() === qLower);

        if (exactTitle) {
            window.location.href = `./recipes.ditail.html?id=${encodeURIComponent(exactTitle.id)}`;
            return;
        }

        if (matchedRecipes.length === 1) {
            window.location.href = `./recipes.ditail.html?id=${encodeURIComponent(matchedRecipes[0].id)}`;
            return;
        }

        const exactCategory = recipes
            .map((r) => r.category)
            .find((c) => c && c.toLowerCase() === qLower);
        if (exactCategory) {
            window.location.href = `./explore_recipes.html?category=${encodeURIComponent(exactCategory)}`;
            return;
        }

        window.location.href = `./explore_recipes.html?q=${encodeURIComponent(q)}`;
    });

    document.addEventListener("click", (event) => {
        if (!wrap.contains(event.target)) {
            closeDropdown();
        }
    });
});

function initHeroSlider() {
    const slider = document.getElementById("heroSlider");
    const track = document.getElementById("heroSliderTrack");
    const dotsWrap = document.getElementById("heroSliderDots");
    const prevBtn = document.getElementById("heroSlidePrev");
    const nextBtn = document.getElementById("heroSlideNext");
    const cardLink = document.getElementById("heroFloatingCard");
    const titleEl = document.getElementById("heroSlideTitle");
    const subtitleEl = document.getElementById("heroSlideSubtitle");

    if (!slider || !track) return;

    const slides = Array.from(track.querySelectorAll(".hero-slide"));
    if (slides.length < 2) return;

    let currentIndex = slides.findIndex((img) => img.classList.contains("is-active"));
    if (currentIndex < 0) currentIndex = 0;

    let wheelLocked = false;
    let autoplayTimer = null;
    let isHovered = false;

    const dots = slides.map((img, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = `hero-slider-dot${i === currentIndex ? " is-active" : ""}`;
        dot.setAttribute("aria-label", `Show slide ${i + 1}: ${img.dataset.title || img.alt}`);
        dot.addEventListener("click", (e) => {
            e.stopPropagation();
            showSlide(i);
            restartAutoplay();
        });
        if (dotsWrap) dotsWrap.appendChild(dot);
        return dot;
    });

    function showSlide(next) {
        currentIndex = (next + slides.length) % slides.length;
        slides.forEach((img, i) => img.classList.toggle("is-active", i === currentIndex));
        dots.forEach((dot, i) => dot.classList.toggle("is-active", i === currentIndex));

        const activeSlide = slides[currentIndex];
        if (titleEl && activeSlide.dataset.title) {
            titleEl.textContent = activeSlide.dataset.title;
        }
        if (subtitleEl && activeSlide.dataset.subtitle) {
            subtitleEl.textContent = activeSlide.dataset.subtitle;
        }
        if (cardLink) {
            cardLink.setAttribute("href", activeSlide.dataset.href || "./explore_recipes.html");
        }
    }

    // Track whether the user paused the slider by clicking or hovering
    let isPausedByClick = false;

    function startAutoplay() {
        stopAutoplay();
        if (isHovered || isPausedByClick) return;
        autoplayTimer = setInterval(() => {
            showSlide(currentIndex + 1);
        }, 1500); // Change image every 1.5 seconds forever (smaller number = faster)
    }

    function stopAutoplay() {
        if (autoplayTimer) {
            clearInterval(autoplayTimer);
            autoplayTimer = null;
        }
    }

    function restartAutoplay() {
        startAutoplay();
    }

    // 1. Hover over the cover image -> stop changing
    slider.addEventListener("mouseenter", () => {
        isHovered = true;
        stopAutoplay();
    });

    // Move mouse away -> start changing again (unless paused by click)
    slider.addEventListener("mouseleave", () => {
        isHovered = false;
        startAutoplay();
    });

    // 2. Click the cover image -> stop / resume changing
    track.addEventListener("click", () => {
        if (swiped) return;
        isPausedByClick = !isPausedByClick;
        if (isPausedByClick) {
            stopAutoplay();
        } else {
            startAutoplay();
        }
    });

    // 3. Previous / Next buttons
    if (prevBtn) {
        prevBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            showSlide(currentIndex - 1);
            restartAutoplay();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            showSlide(currentIndex + 1);
            restartAutoplay();
        });
    }

    // 4. Mouse wheel scroll over the banner changes slides one by one
    track.addEventListener("wheel", (event) => {
        if (Math.abs(event.deltaY) < 4 && Math.abs(event.deltaX) < 4) return;
        event.preventDefault();
        if (wheelLocked) return;
        wheelLocked = true;
        const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
        showSlide(currentIndex + (delta > 0 ? 1 : -1));
        restartAutoplay();
        setTimeout(() => {
            wheelLocked = false;
        }, 450);
    }, { passive: false });

    // 5. Touch swipe left/right (for mobile)
    let touchStartX = 0;
    let touchStartY = 0;
    let swiped = false;

    track.addEventListener("touchstart", (event) => {
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
        swiped = false;
        stopAutoplay();
    }, { passive: true });

    track.addEventListener("touchend", (event) => {
        const dx = touchStartX - event.changedTouches[0].clientX;
        const dy = touchStartY - event.changedTouches[0].clientY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
            swiped = true;
            showSlide(currentIndex + (dx > 0 ? 1 : -1));
        }
        startAutoplay();
    }, { passive: true });

    // Start the slider automatically when the home page loads
    showSlide(currentIndex);
    startAutoplay();
}

// Run the hero slider after the page HTML finishes loading
document.addEventListener("DOMContentLoaded", initHeroSlider);
