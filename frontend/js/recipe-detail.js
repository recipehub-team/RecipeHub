/* ============================================================
   Chom-En / RecipeHub - Recipe Details Page Logic (recipe-detail.js)
   Supports live Supabase backend when configured, and uses shared
   ChomEnData catalog + localStorage custom recipes in standalone mode.
   ============================================================ */

(function () {
    const D = window.ChomEnData || {};
    const LOCAL_RECIPES = D.LOCAL_RECIPES || [];
    const STORAGE_LIKES_KEY = D.STORAGE_LIKES_KEY || "recipehub_detail_likes_v1";
    const STORAGE_DISLIKES_KEY = "recipehub_detail_dislikes_v1";
    const REACTION_RECIPES_KEY = "recipehub_reaction_recipes_v1";
    const STORAGE_COMMENTS_KEY = D.STORAGE_COMMENTS_KEY || "recipehub_detail_comments_v1";
    const STORAGE_REPLIES_KEY = "recipehub_detail_replies_v1";
    const CUSTOM_RECIPES_KEY = D.CUSTOM_RECIPES_KEY || "recipehub_custom_recipes_v1";

    const escapeHtml = D.escapeHtml;
    const formatDuration = D.formatDuration;
    const formatQuantity = D.formatQuantity;
    const difficultyBadgeClass = D.difficultyBadgeClass;
    const showToast = D.showToast;
    const readJsonStorage = D.readJsonStorage;
    const writeJsonStorage = D.writeJsonStorage;
    const getCustomRecipes = D.getCustomRecipes;
    const getAllRecipes = D.getAllRecipes;
    const initMobileNav = D.initMobileNav;

    const ICONS = {
        timer: `<svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="10" x2="14" y1="2" y2="2"></line><line x1="12" x2="15" y1="14" y2="11"></line><circle cx="12" cy="14" r="8"></circle></svg>`,
        flame: `<svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>`,
        clock: `<svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
        utensils: `<svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"></path><path d="M7 2v20"></path><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"></path></svg>`,
        utensilsLg: `<svg class="ui-icon ui-icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"></path><path d="M7 2v20"></path><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"></path></svg>`,
        star: `<svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
        heartOutline: `<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>`,
        heartFilled: `<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>`,
        printer: `<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect width="12" height="8" x="6" y="14"></rect></svg>`,
        link: `<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>`,
        edit: `<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path><path d="m15 5 4 4"></path></svg>`,
        trash: `<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>`,
        bulb: `<svg class="ui-icon ui-icon-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg>`,
        serve: `<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8 16h16a10 10 0 0 0-8-16Z"></path><path d="M2 18h20"></path><path d="M12 2v2"></path></svg>`,
        box: `<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"></path><path d="m3.3 7 8.7 5 8.7-5"></path><path d="M12 22V12"></path></svg>`,
    };

    function renderStepMeta(meta) {
        const raw = String(meta || "").trim();
        if (!raw) return "";
        const clean = raw.replace(/^[⏱💡]\s*/, "");
        if (raw.startsWith("⏱") || /\d+\s*(min|mins|minute|sec|hr|hour)/i.test(clean)) {
            return `${ICONS.timer} ${escapeHtml(clean)}`;
        }
        return `${ICONS.bulb} ${escapeHtml(clean)}`;
    }

    // Detect which page the user came from so the Back button returns there
    function getBackTarget() {
        const fallback = { href: "./index.html", label: "Back to Home", canUseHistory: false };
        try {
            if (!document.referrer) return fallback;
            const refUrl = new URL(document.referrer);
            if (refUrl.origin !== window.location.origin) return fallback;
            const refFile = (refUrl.pathname.split("/").pop() || "index.html").toLowerCase();
            if (refFile === "recipes.ditail.html") return fallback;

            const labels = {
                "index.html": "Back to Home",
                "create-recipe.html": "Back to Share",
                "explore_recipes.html": "Back to Explore",
                "my_recipe.html": "Back to My Recipes",
                "profile.html": "Back to Profile",
            };

            return {
                href: `${refUrl.pathname}${refUrl.search}${refUrl.hash}`,
                label: labels[refFile] || "Back",
                canUseHistory: window.history.length > 1,
            };
        } catch (_e) {
            return fallback;
        }
    }

    function bindSmartBackButtons() {
        const target = getBackTarget();
        document.querySelectorAll(".detail-back-btn").forEach((btn) => {
            btn.setAttribute("href", target.href);
            btn.setAttribute("aria-label", target.label);
            const labelSpan = btn.querySelector("span:last-child");
            if (labelSpan) labelSpan.textContent = target.label;

            btn.addEventListener("click", (e) => {
                if (target.canUseHistory) {
                    e.preventDefault();
                    window.history.back();
                }
            });
        });
    }

    function renderStandaloneRecipe(container, recipe) {
        const likesMap = readJsonStorage(STORAGE_LIKES_KEY, {});
        const dislikesMap = readJsonStorage(STORAGE_DISLIKES_KEY, {});
        const commentsMap = readJsonStorage(STORAGE_COMMENTS_KEY, {});
        const repliesMap = readJsonStorage(STORAGE_REPLIES_KEY, {});
        let activeReplyCommentId = null;
        let isLiked = Boolean(likesMap[recipe.id]);
        let isDisliked = Boolean(dislikesMap[recipe.id]);
        let likeCount = recipe.likes + (isLiked ? 1 : 0);
        let currentServings = recipe.servings;
        const checkedIndexes = new Set();

        const totalTime = (Number(recipe.prep_time) || 0) + (Number(recipe.cook_time) || 0);
        const relatedRecipes = getAllRecipes().filter((r) => r.id !== recipe.id).slice(0, 3);

        document.title = `${recipe.title} | RecipeHub`;

        function getAllComments() {
            const custom = Array.isArray(commentsMap[recipe.id]) ? commentsMap[recipe.id] : [];
            return [...custom, ...recipe.comments];
        }

        function buildIngredientItems() {
            const factor = currentServings / recipe.servings;
            return recipe.ingredients
                .map((ing, idx) => {
                    const scaledQty = formatQuantity(ing.qty * factor);
                    const qtyText = scaledQty
                        ? `${scaledQty}${ing.unit ? ` ${ing.unit}` : ""}`
                        : ing.unit || "";
                    const isChecked = checkedIndexes.has(idx);
                    return `
                        <li class="${isChecked ? "checked" : ""}" data-ing-index="${idx}">
                            <input type="checkbox" ${isChecked ? "checked" : ""} aria-label="Check ${escapeHtml(ing.item)}">
                            <span>
                                ${qtyText ? `<strong class="ingredient-qty">${escapeHtml(qtyText)}</strong> ` : ""}${escapeHtml(ing.item)}${ing.note ? ` <span class="ingredient-note">(${escapeHtml(ing.note)})</span>` : ""
                        }
                            </span>
                        </li>`;
                })
                .join("");
        }

        function getLoggedInUser() {
            try {
                const raw = localStorage.getItem("recipehub_user");
                const parsed = raw ? JSON.parse(raw) : null;
                return parsed && parsed.loggedIn ? parsed : null;
            } catch (_e) {
                return null;
            }
        }

        function getCommentKey(comment, idx) {
            return comment.id || `seed-${recipe.id}-${idx}`;
        }

        function getRepliesFor(commentKey) {
            const list = repliesMap[commentKey];
            return Array.isArray(list) ? list : [];
        }

        function buildRepliesHtml(commentKey) {
            const replies = getRepliesFor(commentKey);
            if (!replies.length) return "";
            return `
                <div class="comment-replies">
                    ${replies
                        .map((r) => {
                            const avatarHtml = r.avatar
                                ? `<img src="${escapeHtml(r.avatar)}" alt="${escapeHtml(r.author)}" class="comment-avatar comment-avatar-sm">`
                                : `<div class="comment-avatar comment-avatar-sm">${escapeHtml((r.author || "G").charAt(0).toUpperCase())}</div>`;
                            return `
                                <div class="comment-reply-item">
                                    ${avatarHtml}
                                    <div class="comment-body">
                                        <div class="comment-head">
                                            <strong>${escapeHtml(r.author)}</strong>
                                            ${String(r.author || "").trim().toLowerCase() === String(recipe.author?.name || "").trim().toLowerCase() ? `<span class="badge badge-green comment-cook-badge">Cook</span>` : ""}
                                            <small>${escapeHtml(r.date)}</small>
                                        </div>
                                        <p class="comment-text">${escapeHtml(r.text)}</p>
                                        <div class="comment-actions">
                                            <button type="button" class="text-action-btn danger" data-delete-reply="${escapeHtml(r.id)}" data-reply-parent="${escapeHtml(commentKey)}">🗑 Delete</button>
                                        </div>
                                    </div>
                                </div>`;
                        })
                        .join("")}
                </div>`;
        }

        function buildCommentsHtml() {
            const rows = getAllComments();
            if (!rows.length) {
                return `<p style="font-size:13px;color:var(--text-soft);padding:12px 0;">No comments yet. Be the first to share a cooking tip!</p>`;
            }
            const currentUser = getLoggedInUser();
            const defaultAuthor = currentUser ? currentUser.name || "" : "";

            return rows
                .map((c, idx) => {
                    const commentKey = getCommentKey(c, idx);
                    const avatarHtml = c.avatar
                        ? `<img src="${escapeHtml(c.avatar)}" alt="${escapeHtml(c.author)}" class="comment-avatar">`
                        : `<div class="comment-avatar">${escapeHtml((c.author || "G").charAt(0).toUpperCase())}</div>`;
                    const isReplying = activeReplyCommentId === commentKey;
                    return `
                        <article class="comment-item" data-comment-key="${escapeHtml(commentKey)}">
                            ${avatarHtml}
                            <div class="comment-body">
                                <div class="comment-head">
                                    <strong>${escapeHtml(c.author)}</strong>
                                    ${String(c.author || "").trim().toLowerCase() === String(recipe.author?.name || "").trim().toLowerCase() ? `<span class="badge badge-green comment-cook-badge">Cook</span>` : ""}
                                    <small>${escapeHtml(c.date)}</small>
                                </div>
                                <p class="comment-text">${escapeHtml(c.text)}</p>
                                <div class="comment-actions">
                                    <button type="button" class="text-action-btn comment-reply-trigger" data-reply-to="${escapeHtml(commentKey)}" data-reply-author="${escapeHtml(c.author)}">↩ Reply</button>
                                    ${c.isLocal
                                        ? `<button type="button" class="text-action-btn danger ui-icon-inline" data-delete-local-comment="${escapeHtml(c.id)}">${ICONS.trash} Delete</button>`
                                        : ""
                                    }
                                </div>
                                ${buildRepliesHtml(commentKey)}
                                ${isReplying
                                    ? `<form class="comment-reply-form" data-reply-form="${escapeHtml(commentKey)}">
                                            <input type="text" class="form-control comment-reply-name" name="replyAuthor" placeholder="Your name" value="${escapeHtml(defaultAuthor)}" required maxlength="60">
                                            <textarea class="form-control comment-reply-text" name="replyText" rows="2" placeholder="Reply to ${escapeHtml(c.author)}..." required maxlength="500"></textarea>
                                            <div class="comment-reply-form-actions">
                                                <button type="submit" class="btn btn-primary btn-sm">Send Reply</button>
                                                <button type="button" class="btn btn-outline btn-sm" data-cancel-reply>Cancel</button>
                                            </div>
                                       </form>`
                                    : ""
                                }
                            </div>
                        </article>`;
                })
                .join("");
        }

        function updateProgress() {
            const total = recipe.ingredients.length;
            const done = checkedIndexes.size;
            const textEl = document.getElementById("ingredientsProgressText");
            const fillEl = document.getElementById("ingredientsProgressFill");
            if (textEl) textEl.textContent = `${done} of ${total} ready`;
            if (fillEl) fillEl.style.width = `${total ? Math.round((done / total) * 100) : 0}%`;
        }

        container.innerHTML = `
            <div class="detail-topbar">
                <nav class="breadcrumb" aria-label="Breadcrumb">
                    <a href="./index.html">Home</a>
                    <span>›</span>
                    <a href="./explore_recipes.html">Explore</a>
                    <span>›</span>
                    <a href="./explore_recipes.html?category=${encodeURIComponent(recipe.category)}">${escapeHtml(recipe.category)}</a>
                    <span>›</span>
                    <span aria-current="page">${escapeHtml(recipe.title)}</span>
                </nav>
                <a href="./index.html" class="detail-back-btn" aria-label="Back to Recipes">
                    <span class="back-icon-circle" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M19 12H5"></path>
                            <path d="m12 19-7-7 7-7"></path>
                        </svg>
                    </span>
                    <span>Back</span>
                </a>
            </div>

            <section class="detail-hero">
                <div class="detail-image-wrap">
                    <img src="${escapeHtml(recipe.image_url)}" alt="${escapeHtml(recipe.image_alt || recipe.title)}">
                </div>

                <div class="detail-info">
                    <div class="detail-badges">
                        <span class="badge badge-orange">${escapeHtml(recipe.category)}</span>
                        <span class="badge ${difficultyBadgeClass(recipe.difficulty)}">${escapeHtml(recipe.difficulty)}</span>
                        ${recipe.is_featured ? `<span class="badge badge-gold">${ICONS.star} Popular</span>` : ""}
                    </div>

                    <h1>${escapeHtml(recipe.title)}</h1>
                    <p class="detail-desc">${escapeHtml(recipe.description)}</p>

                    ${recipe.tags && recipe.tags.length
                ? `<div class="detail-diet-tags">${recipe.tags
                    .map((t) => `<span class="detail-tag">${escapeHtml(t)}</span>`)
                    .join("")}</div>`
                : ""
            }

                    <div class="detail-meta-grid">
                        <div class="meta-box">
                            <small>${ICONS.timer} Prep Time</small>
                            <strong>${escapeHtml(formatDuration(recipe.prep_time))}</strong>
                        </div>
                        <div class="meta-box">
                            <small>${ICONS.flame} Cook Time</small>
                            <strong>${escapeHtml(formatDuration(recipe.cook_time))}</strong>
                        </div>
                        <div class="meta-box">
                            <small>${ICONS.clock} Total Time</small>
                            <strong>${escapeHtml(formatDuration(totalTime))}</strong>
                        </div>
                        <div class="meta-box">
                            <small>${ICONS.utensils} Servings</small>
                            <strong id="metaServingsValue">${currentServings} servings</strong>
                        </div>
                    </div>

                    <a href="./profile.html?cook=${encodeURIComponent(recipe.author.name)}" class="detail-author-card" aria-label="View ${escapeHtml(recipe.author.name)}'s profile" title="View ${escapeHtml(recipe.author.name)}'s profile">
                        <img src="${escapeHtml(recipe.author.avatar)}" alt="${escapeHtml(recipe.author.name)}">
                        <div class="detail-author-meta">
                            <strong>${escapeHtml(recipe.author.name)}</strong>
                            <small>Shared ${escapeHtml(recipe.author.date)} · ${escapeHtml(recipe.author.cuisine)}</small>
                            <div class="detail-author-note">"${escapeHtml(recipe.author.note)}"</div>
                        </div>
                    </a>

                    <div class="detail-actions">
                        <button type="button" class="btn ${isLiked ? "btn-accent" : "btn-outline"}" id="detailLikeBtn" aria-pressed="${isLiked}">
                            <span id="detailLikeHeart" class="ui-icon-inline">${isLiked ? ICONS.heartFilled : ICONS.heartOutline}</span>
                            <span>${isLiked ? "Saved" : "Like"} (<span id="detailLikeCount">${likeCount}</span>)</span>
                        </button>
                        <button type="button" class="btn ${isDisliked ? "btn-danger-outline" : "btn-outline"}" id="detailDislikeBtn" aria-pressed="${isDisliked}" title="Heartbreak">
                            <svg class="card-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:16px;height:16px;vertical-align:middle;">
                                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
                                <path d="m12 13-1-1 2-2-3-3 2-2"></path>
                            </svg>
                            <span>${isDisliked ? "Disliked" : "Dislike"}</span>
                        </button>
                        <button type="button" class="btn btn-outline" id="printRecipeBtn">${ICONS.printer} Print</button>
                        <button type="button" class="btn btn-outline" id="shareRecipeBtn">${ICONS.link} Share Link</button>
                        <a href="./chat.html?cook=${encodeURIComponent(recipe.author.name)}&recipe=${encodeURIComponent(recipe.id)}" class="btn btn-primary">💬 Chat with Cook</a>
                        ${recipe.isCustom
                ? `
                                <a href="./create-recipe.html?id=${encodeURIComponent(recipe.id)}" class="btn btn-soft">${ICONS.edit} Edit</a>
                                <button type="button" class="btn btn-danger-outline" id="deleteCustomRecipeBtn">${ICONS.trash} Delete</button>
                                `
                : ""
            }
                    </div>
                </div>
            </section>

            <section class="card detail-nutrition-card" aria-label="Nutrition Summary">
                <div class="detail-nutrition-head">
                    <h2>Nutrition Snapshot</h2>
                    <small>Estimated per serving</small>
                </div>
                <div class="detail-nutrition-grid">
                    <div class="nutrition-box">
                        <strong>${escapeHtml(recipe.nutrition.calories)}</strong>
                        <span>Calories</span>
                    </div>
                    <div class="nutrition-box">
                        <strong>${escapeHtml(recipe.nutrition.protein)}</strong>
                        <span>Protein</span>
                    </div>
                    <div class="nutrition-box">
                        <strong>${escapeHtml(recipe.nutrition.carbs)}</strong>
                        <span>Carbohydrates</span>
                    </div>
                    <div class="nutrition-box">
                        <strong>${escapeHtml(recipe.nutrition.fat)}</strong>
                        <span>Fat</span>
                    </div>
                </div>
            </section>

            <section class="detail-body-grid">
                <div class="card">
                    <div class="ingredients-header">
                        <h2 class="card-title">Ingredients (${recipe.ingredients.length})</h2>
                        <div class="detail-serving-scaler" aria-label="Adjust servings">
                            <button type="button" class="scaler-btn" id="decreaseServingsBtn" aria-label="Decrease servings">−</button>
                            <span class="scaler-label" id="scalerLabel">${currentServings} servings</span>
                            <button type="button" class="scaler-btn" id="increaseServingsBtn" aria-label="Increase servings">+</button>
                        </div>
                    </div>

                    <div class="ingredients-progress">
                        <span id="ingredientsProgressText">0 of ${recipe.ingredients.length} ready</span>
                        <div class="ingredients-progress-bar" aria-hidden="true">
                            <div class="ingredients-progress-fill" id="ingredientsProgressFill"></div>
                        </div>
                    </div>

                    <ul class="ingredients-list" id="ingredientsList">
                        ${buildIngredientItems()}
                    </ul>
                </div>

                <div class="card">
                    <h2 class="card-title">Step-by-Step Instructions (${recipe.steps.length} steps)</h2>
                    <ol class="steps-list">
                        ${recipe.steps
                .map(
                    (step, idx) => `
                            <li>
                                <span class="step-badge">${idx + 1}</span>
                                <div class="step-content">
                                    <span class="step-title">${escapeHtml(step.title)}</span>
                                    <p class="step-text">${escapeHtml(step.text)}</p>
                                    ${step.meta ? `<span class="step-meta">${renderStepMeta(step.meta)}</span>` : ""}
                                </div>
                            </li>`
                )
                .join("")}
                    </ol>
                </div>
            </section>

            <section class="card detail-tips-card">
                <h2 class="card-title">Chef's Tips &amp; Serving Guide</h2>
                <div class="detail-tips-grid">
                    <ul class="tips-list">
                        ${recipe.tips
                .map(
                    (tip) => `
                            <li>
                                <span class="tips-icon" aria-hidden="true">${ICONS.bulb}</span>
                                <span>${escapeHtml(tip)}</span>
                            </li>`
                )
                .join("")}
                    </ul>
                    <div class="serving-storage-stack">
                        <div class="info-callout">
                            <strong>${ICONS.serve} What to Serve With</strong>
                            <p>${escapeHtml(recipe.serveWith)}</p>
                        </div>
                        <div class="info-callout">
                            <strong>${ICONS.box} Storage &amp; Reheating</strong>
                            <p>${escapeHtml(recipe.storage)}</p>
                        </div>
                    </div>
                </div>
            </section>

            <section class="card detail-comments-card" id="commentsSection">
                <h2 class="card-title">Community Comments (<span id="commentTotalCount">${getAllComments().length}</span>)</h2>

                <div class="comment-form-box">
                    <form id="newCommentForm">
                        <div class="form-group" style="margin-bottom:12px;">
                            <label for="commentAuthor" class="form-label">Your Name</label>
                            <input type="text" id="commentAuthor" class="form-control" maxlength="60"
                                placeholder="e.g., Sreyneang" required>
                        </div>
                        <div class="form-group" style="margin-bottom:12px;">
                            <label for="commentInput" class="form-label">Share a review or cooking tip</label>
                            <textarea id="commentInput" class="form-control" rows="3" maxlength="1000"
                                placeholder="Tell others how this dish turned out or share your twist..." required></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary btn-sm">Post Comment</button>
                    </form>
                </div>

                <div id="commentsList">${buildCommentsHtml()}</div>
            </section>

            <section class="detail-related-section">
                <div class="section-heading">
                    <div>
                        <span class="section-eyebrow">Keep cooking</span>
                        <h2>More Recipes to Try</h2>
                        <p>Explore more popular dishes from the RecipeHub community.</p>
                    </div>
                    <a href="./index.html" class="section-link">View all →</a>
                </div>
                <div class="recipe-grid">
                    ${relatedRecipes
                .map(
                    (r) => `
                        <article class="recipe-card">
                            <div class="recipe-card-media">
                                <a href="./recipes.ditail.html?id=${encodeURIComponent(r.id)}" class="recipe-card-media-link">
                                    <img src="${escapeHtml(r.image_url)}" alt="${escapeHtml(r.image_alt || r.title)}">
                                </a>
                                <span class="recipe-card-badge">${escapeHtml(r.category)}</span>
                                ${r.is_featured ? `<span class="recipe-card-featured">${ICONS.star} Popular</span>` : ""}
                            </div>
                            <div class="recipe-card-body">
                                <h3 class="recipe-card-title">
                                    <a href="./recipes.ditail.html?id=${encodeURIComponent(r.id)}">${escapeHtml(r.title)}</a>
                                </h3>
                                <p class="recipe-card-desc">${escapeHtml(r.description)}</p>
                                <div class="recipe-card-meta">
                                    <span>${ICONS.timer} ${formatDuration((Number(r.prep_time) || 0) + (Number(r.cook_time) || 0))}</span>
                                    <span>• ${escapeHtml(r.difficulty)}</span>
                                    <span>• ${r.servings} servings</span>
                                </div>
                                <div class="recipe-card-footer">
                                    <a href="./profile.html?cook=${encodeURIComponent(r.author.name)}" class="recipe-author" aria-label="View ${escapeHtml(r.author.name)}'s profile" title="View ${escapeHtml(r.author.name)}'s profile">
                                        <img src="${escapeHtml(r.author.avatar)}" alt="${escapeHtml(r.author.name)}" class="recipe-author-avatar">
                                        <span>${escapeHtml(r.author.name)}</span>
                                    </a>
                                    ${typeof D.renderCardActions === "function" ? D.renderCardActions(r, likesMap) : `<span class="badge badge-orange">${ICONS.heartOutline} ${r.likes}</span>`}
                                </div>
                            </div>
                        </article>`
                )
                .join("")}
                </div>
            </section>
        `;

        // Bind ingredient checkbox toggles
        if (typeof D.bindCardActions === "function") D.bindCardActions(container);
        const ingredientsListEl = document.getElementById("ingredientsList");
        function bindIngredientEvents() {
            ingredientsListEl.querySelectorAll("li[data-ing-index]").forEach((li) => {
                const cb = li.querySelector("input[type='checkbox']");
                const idx = Number(li.dataset.ingIndex);
                li.addEventListener("click", (e) => {
                    if (e.target !== cb) cb.checked = !cb.checked;
                    if (cb.checked) checkedIndexes.add(idx);
                    else checkedIndexes.delete(idx);
                    li.classList.toggle("checked", cb.checked);
                    updateProgress();
                });
            });
        }
        bindIngredientEvents();
        updateProgress();

        // Bind serving scaler buttons
        const decBtn = document.getElementById("decreaseServingsBtn");
        const incBtn = document.getElementById("increaseServingsBtn");
        const scalerLabel = document.getElementById("scalerLabel");
        const metaServingsValue = document.getElementById("metaServingsValue");

        function updateServings(next) {
            currentServings = Math.min(12, Math.max(1, next));
            const label = `${currentServings} serving${currentServings === 1 ? "" : "s"}`;
            scalerLabel.textContent = label;
            metaServingsValue.textContent = label;
            decBtn.disabled = currentServings <= 1;
            incBtn.disabled = currentServings >= 12;
            ingredientsListEl.innerHTML = buildIngredientItems();
            bindIngredientEvents();
            updateProgress();
        }
        decBtn.addEventListener("click", () => updateServings(currentServings - 1));
        incBtn.addEventListener("click", () => updateServings(currentServings + 1));

        // Bind Like & Dislike buttons (synced with Home, Explore & My Recipes)
        const likeBtn = document.getElementById("detailLikeBtn");
        const dislikeBtn = document.getElementById("detailDislikeBtn");
        const likeHeart = document.getElementById("detailLikeHeart");

        function saveReactionSnapshot() {
            const snapshots = readJsonStorage(REACTION_RECIPES_KEY, {});
            snapshots[recipe.id] = {
                id: recipe.id,
                title: recipe.title,
                image_url: recipe.image_url,
                category: recipe.category,
                description: recipe.description,
                href: `./recipes.ditail.html?id=${encodeURIComponent(recipe.id)}`,
            };
            writeJsonStorage(REACTION_RECIPES_KEY, snapshots);
        }

        function syncReactionButtons() {
            likeCount = recipe.likes + (isLiked ? 1 : 0);
            likeBtn.classList.toggle("btn-accent", isLiked);
            likeBtn.classList.toggle("btn-outline", !isLiked);
            likeBtn.setAttribute("aria-pressed", String(isLiked));
            likeHeart.innerHTML = isLiked ? ICONS.heartFilled : ICONS.heartOutline;
            likeBtn.querySelector("span:last-child").innerHTML =
                `${isLiked ? "Saved" : "Like"} (<span id="detailLikeCount">${likeCount}</span>)`;

            if (dislikeBtn) {
                dislikeBtn.classList.toggle("btn-danger-outline", isDisliked);
                dislikeBtn.classList.toggle("btn-outline", !isDisliked);
                dislikeBtn.setAttribute("aria-pressed", String(isDisliked));
                const label = dislikeBtn.querySelector("span");
                if (label) label.textContent = isDisliked ? "Disliked" : "Dislike";
            }
        }

        likeBtn.addEventListener("click", () => {
            isLiked = !isLiked;
            if (isLiked) {
                isDisliked = false;
                likesMap[recipe.id] = true;
                delete dislikesMap[recipe.id];
                saveReactionSnapshot();
            } else {
                delete likesMap[recipe.id];
            }
            writeJsonStorage(STORAGE_LIKES_KEY, likesMap);
            writeJsonStorage(STORAGE_DISLIKES_KEY, dislikesMap);
            syncReactionButtons();
            showToast(isLiked ? "Added to your saved recipes!" : "Removed from saved recipes.", "success");
        });

        if (dislikeBtn) {
            dislikeBtn.addEventListener("click", () => {
                isDisliked = !isDisliked;
                if (isDisliked) {
                    isLiked = false;
                    dislikesMap[recipe.id] = true;
                    delete likesMap[recipe.id];
                    saveReactionSnapshot();
                } else {
                    delete dislikesMap[recipe.id];
                }
                writeJsonStorage(STORAGE_LIKES_KEY, likesMap);
                writeJsonStorage(STORAGE_DISLIKES_KEY, dislikesMap);
                syncReactionButtons();
                showToast(isDisliked ? "Saved to Disliked Recipes in My Recipes." : "Removed dislike.", "info");
            });
        }

        // Bind Print button
        document.getElementById("printRecipeBtn").addEventListener("click", () => window.print());

        // Bind Share button
        document.getElementById("shareRecipeBtn").addEventListener("click", async () => {
            const url = window.location.href;
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(url);
                    showToast("Recipe link copied to clipboard!", "success");
                } else {
                    throw new Error("Clipboard unavailable");
                }
            } catch (_e) {
                showToast("Copy the link from your browser address bar to share.", "info");
            }
        });

        // Bind Delete button for custom recipes saved locally
        const deleteCustomBtn = document.getElementById("deleteCustomRecipeBtn");
        if (deleteCustomBtn) {
            deleteCustomBtn.addEventListener("click", () => {
                const confirmed = window.confirm(`Delete "${recipe.title}" permanently?`);
                if (!confirmed) return;
                const remaining = getCustomRecipes().filter((r) => r.id !== recipe.id);
                writeJsonStorage(CUSTOM_RECIPES_KEY, remaining);
                showToast("Recipe deleted.", "info");
                setTimeout(() => {
                    window.location.href = "./recipes.ditail.html";
                }, 400);
            });
        }

        // Bind local comment form, replies & deletion
        const commentForm = document.getElementById("newCommentForm");
        const commentsListEl = document.getElementById("commentsList");
        const commentTotalEl = document.getElementById("commentTotalCount");

        function getTotalCommentCount() {
            const baseComments = getAllComments();
            const replyCount = baseComments.reduce(
                (acc, c, idx) => acc + getRepliesFor(getCommentKey(c, idx)).length,
                0
            );
            return baseComments.length + replyCount;
        }

        function refreshCommentsUi() {
            commentsListEl.innerHTML = buildCommentsHtml();
            commentTotalEl.textContent = String(getTotalCommentCount());
            bindCommentActions();
        }

        function bindCommentActions() {
            // Delete a parent comment
            commentsListEl.querySelectorAll("[data-delete-local-comment]").forEach((btn) => {
                btn.addEventListener("click", () => {
                    const targetId = btn.dataset.deleteLocalComment;
                    const existing = Array.isArray(commentsMap[recipe.id]) ? commentsMap[recipe.id] : [];
                    commentsMap[recipe.id] = existing.filter((c) => c.id !== targetId);
                    delete repliesMap[targetId];
                    if (activeReplyCommentId === targetId) activeReplyCommentId = null;
                    writeJsonStorage(STORAGE_COMMENTS_KEY, commentsMap);
                    writeJsonStorage(STORAGE_REPLIES_KEY, repliesMap);
                    refreshCommentsUi();
                    showToast("Comment removed.", "info");
                });
            });

            // Open inline reply box under a comment
            commentsListEl.querySelectorAll("[data-reply-to]").forEach((btn) => {
                btn.addEventListener("click", () => {
                    const key = btn.dataset.replyTo;
                    activeReplyCommentId = activeReplyCommentId === key ? null : key;
                    refreshCommentsUi();
                    if (activeReplyCommentId) {
                        const textBox = commentsListEl.querySelector(`[data-reply-form="${CSS.escape(key)}"] textarea`);
                        if (textBox) textBox.focus();
                    }
                });
            });

            // Cancel reply
            commentsListEl.querySelectorAll("[data-cancel-reply]").forEach((btn) => {
                btn.addEventListener("click", () => {
                    activeReplyCommentId = null;
                    refreshCommentsUi();
                });
            });

            // Submit a reply
            commentsListEl.querySelectorAll("[data-reply-form]").forEach((form) => {
                form.addEventListener("submit", (e) => {
                    e.preventDefault();
                    const parentKey = form.dataset.replyForm;
                    const nameInput = form.querySelector('input[name="replyAuthor"]');
                    const textInput = form.querySelector('textarea[name="replyText"]');
                    const author = nameInput ? nameInput.value.trim() : "";
                    const text = textInput ? textInput.value.trim() : "";
                    if (!author || !text) return;

                    const currentUser = getLoggedInUser();
                    const list = Array.isArray(repliesMap[parentKey]) ? repliesMap[parentKey] : [];
                    list.push({
                        id: `reply-${Date.now()}`,
                        author,
                        avatar: currentUser && currentUser.avatar ? currentUser.avatar : "",
                        date: "Just now",
                        text,
                    });
                    repliesMap[parentKey] = list;
                    writeJsonStorage(STORAGE_REPLIES_KEY, repliesMap);
                    activeReplyCommentId = null;
                    refreshCommentsUi();
                    showToast("Reply posted!", "success");
                });
            });

            // Delete a reply
            commentsListEl.querySelectorAll("[data-delete-reply]").forEach((btn) => {
                btn.addEventListener("click", () => {
                    const replyId = btn.dataset.deleteReply;
                    const parentKey = btn.dataset.replyParent;
                    const list = Array.isArray(repliesMap[parentKey]) ? repliesMap[parentKey] : [];
                    repliesMap[parentKey] = list.filter((r) => r.id !== replyId);
                    writeJsonStorage(STORAGE_REPLIES_KEY, repliesMap);
                    refreshCommentsUi();
                    showToast("Reply removed.", "info");
                });
            });
        }

        // Pre-fill main comment author if user is logged in
        const mainAuthorInput = document.getElementById("commentAuthor");
        const loggedUser = getLoggedInUser();
        if (mainAuthorInput && loggedUser && loggedUser.name && !mainAuthorInput.value) {
            mainAuthorInput.value = loggedUser.name;
        }

        commentTotalEl.textContent = String(getTotalCommentCount());
        bindCommentActions();
        bindSmartBackButtons();

        commentForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const authorInput = document.getElementById("commentAuthor");
            const textInput = document.getElementById("commentInput");
            const author = authorInput.value.trim();
            const text = textInput.value.trim();
            if (!author || !text) return;

            const currentUser = getLoggedInUser();
            const existing = Array.isArray(commentsMap[recipe.id]) ? commentsMap[recipe.id] : [];
            existing.unshift({
                id: `local-${Date.now()}`,
                author,
                avatar: currentUser && currentUser.avatar ? currentUser.avatar : "",
                date: "Just now",
                text,
                isLocal: true,
            });
            commentsMap[recipe.id] = existing;
            writeJsonStorage(STORAGE_COMMENTS_KEY, commentsMap);

            textInput.value = "";
            refreshCommentsUi();
            showToast("Comment posted!", "success");
        });
    }

    function renderNotFound(container, requestedId) {
        document.title = "Recipe Not Found | RecipeHub";
        const backTarget = getBackTarget();
        container.innerHTML = `
            <div class="empty-state" style="margin-bottom:36px;">
                <div class="empty-icon">${ICONS.utensilsLg}</div>
                <h3>Recipe Not Found</h3>
                <p>We couldn't find a recipe matching "${escapeHtml(requestedId)}". Pick one of our featured dishes below to view full ingredients and steps.</p>
                <a href="${escapeHtml(backTarget.href)}" class="detail-back-btn" aria-label="${escapeHtml(backTarget.label)}">
                    <span class="back-icon-circle" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M19 12H5"></path>
                            <path d="m12 19-7-7 7-7"></path>
                        </svg>
                    </span>
                    <span>Back to Home</span>
                </a>
            </div>
            <div class="recipe-grid">
                ${LOCAL_RECIPES.slice(0, 3)
                .map(
                    (r) => `
                    <article class="recipe-card">
                        <div class="recipe-card-media">
                            <a href="./recipes.ditail.html?id=${encodeURIComponent(r.id)}" class="recipe-card-media-link">
                                <img src="${escapeHtml(r.image_url)}" alt="${escapeHtml(r.title)}">
                            </a>
                            <span class="recipe-card-badge">${escapeHtml(r.category)}</span>
                        </div>
                        <div class="recipe-card-body">
                            <h3 class="recipe-card-title">
                                <a href="./recipes.ditail.html?id=${encodeURIComponent(r.id)}">${escapeHtml(r.title)}</a>
                            </h3>
                            <p class="recipe-card-desc">${escapeHtml(r.description)}</p>
                        </div>
                    </article>`
                )
                .join("")}
            </div>
        `;
    }

    async function runSupabaseDetail(RH, container, recipeId) {
        const cfg = window.RECIPEHUB_CONFIG || {};
        await RH.auth.init();

        if (!recipeId) {
            renderStandaloneRecipe(container, LOCAL_RECIPES[0]);
            return;
        }

        let recipe = null;
        let isLiked = false;
        let likeCount = 0;

        try {
            const { data, error } = await RH.supabase
                .from("recipes")
                .select(`
                    *,
                    profiles!recipes_user_id_fkey ( id, username, full_name, avatar_url, bio, favorite_cuisine ),
                    likes ( count )
                `)
                .eq("id", recipeId)
                .maybeSingle();

            if (error) throw error;
            if (!data) {
                const localMatch = getAllRecipes().find((r) => r.id === recipeId);
                if (localMatch) {
                    renderStandaloneRecipe(container, localMatch);
                    return;
                }
                renderNotFound(container, recipeId);
                return;
            }

            recipe = data;
            likeCount = RH.extractCount(recipe.likes);
            document.title = `${recipe.title} | RecipeHub`;

            if (RH.auth.isLoggedIn()) {
                const { data: myLike } = await RH.supabase
                    .from("likes")
                    .select("id")
                    .eq("recipe_id", recipe.id)
                    .eq("user_id", RH.auth.user.id)
                    .maybeSingle();
                isLiked = Boolean(myLike);
            }

            const normalizeList = (raw) => {
                if (Array.isArray(raw)) return raw.filter((item) => String(item).trim() !== "");
                if (typeof raw === "string") {
                    try {
                        const parsed = JSON.parse(raw);
                        if (Array.isArray(parsed)) return parsed;
                    } catch (_e) {
                        return raw.split("\n").map((s) => s.trim()).filter(Boolean);
                    }
                }
                return [];
            };

            const author = recipe.profiles || {};
            const authorName = author.full_name || author.username || "Home Cook";
            const imageUrl = RH.safeUrl(recipe.image_url, RH.PLACEHOLDER_RECIPE_IMAGE);
            const totalTime = (Number(recipe.prep_time) || 0) + (Number(recipe.cook_time) || 0);
            const ingredients = normalizeList(recipe.ingredients);
            const instructions = normalizeList(recipe.instructions);
            const canManage =
                RH.auth.isLoggedIn() &&
                (RH.auth.user.id === recipe.user_id || RH.auth.isAdmin());

            container.innerHTML = `
                <div class="detail-topbar">
                    <nav class="breadcrumb" aria-label="Breadcrumb">
                        <a href="./index.html">Home</a>
                        <span>›</span>
                        <a href="./explore_recipes.html">Explore</a>
                        <span>›</span>
                        <a href="./explore_recipes.html?category=${encodeURIComponent(recipe.category)}">${RH.escapeHtml(recipe.category)}</a>
                        <span>›</span>
                        <span>${RH.escapeHtml(recipe.title)}</span>
                    </nav>
                    <a href="./explore_recipes.html" class="detail-back-btn" aria-label="Back to Recipes">
                        <span class="back-icon-circle" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M19 12H5"></path>
                                <path d="m12 19-7-7 7-7"></path>
                            </svg>
                        </span>
                        <span>Back</span>
                    </a>
                </div>

                <section class="detail-hero">
                    <div class="detail-image-wrap">
                        <img src="${RH.escapeHtml(imageUrl)}" alt="${RH.escapeHtml(recipe.title)}"
                             onerror="this.onerror=null;this.src='${RH.PLACEHOLDER_RECIPE_IMAGE}';">
                    </div>

                    <div class="detail-info">
                        <div class="detail-badges">
                            <span class="badge badge-orange">${RH.escapeHtml(recipe.category)}</span>
                            <span class="badge ${RH.difficultyBadgeClass(recipe.difficulty)}">${RH.escapeHtml(recipe.difficulty)}</span>
                            ${recipe.status !== "published" ? `<span class="badge ${RH.statusBadgeClass(recipe.status)}">${RH.escapeHtml(recipe.status)}</span>` : ""}
                            ${recipe.is_featured ? `<span class="badge badge-gold">${ICONS.star} Featured</span>` : ""}
                        </div>

                        <h1>${RH.escapeHtml(recipe.title)}</h1>
                        <p class="detail-desc">${RH.escapeHtml(recipe.description)}</p>

                        <div class="detail-meta-grid">
                            <div class="meta-box">
                                <small>${ICONS.timer} Prep Time</small>
                                <strong>${RH.escapeHtml(RH.formatDuration(recipe.prep_time))}</strong>
                            </div>
                            <div class="meta-box">
                                <small>${ICONS.flame} Cook Time</small>
                                <strong>${RH.escapeHtml(RH.formatDuration(recipe.cook_time))}</strong>
                            </div>
                            <div class="meta-box">
                                <small>${ICONS.clock} Total Time</small>
                                <strong>${RH.escapeHtml(RH.formatDuration(totalTime))}</strong>
                            </div>
                            <div class="meta-box">
                                <small>${ICONS.utensils} Servings</small>
                                <strong>${Number(recipe.servings) || 1} servings</strong>
                            </div>
                        </div>

                        <a href="./profile.html?${(author.id || recipe.user_id) ? `id=${encodeURIComponent(author.id || recipe.user_id)}` : `cook=${encodeURIComponent(authorName)}`}" class="detail-author-card" aria-label="View ${RH.escapeHtml(authorName)}'s profile" title="View ${RH.escapeHtml(authorName)}'s profile">
                            ${RH.renderAvatarHtml(author, "author-fallback")}
                            <div class="detail-author-meta">
                                <strong>${RH.escapeHtml(authorName)}</strong>
                                <small>
                                    Shared ${RH.escapeHtml(RH.formatDate(recipe.created_at))}
                                    ${author.favorite_cuisine ? ` · Loves ${RH.escapeHtml(author.favorite_cuisine)}` : ""}
                                </small>
                            </div>
                        </a>

                        <div class="detail-actions">
                            <button type="button" class="btn ${isLiked ? "btn-accent" : "btn-outline"} ${isLiked ? "liked" : ""}" id="detailLikeBtn">
                                <span data-like-heart class="ui-icon-inline">${isLiked ? ICONS.heartFilled : ICONS.heartOutline}</span>
                                <span>Like (<span data-like-count>${likeCount}</span>)</span>
                            </button>
                            <button type="button" class="btn btn-outline" id="printRecipeBtn">${ICONS.printer} Print</button>
                            <button type="button" class="btn btn-outline" id="shareRecipeBtn">${ICONS.link} Share Link</button>
                            ${!RH.auth.isLoggedIn() || RH.auth.user.id !== recipe.user_id
                                ? `<a href="./chat.html?id=${encodeURIComponent(author.id || recipe.user_id)}&recipe=${encodeURIComponent(recipe.id)}" class="btn btn-primary">💬 Chat with Cook</a>`
                                : ""
                            }
                            ${canManage
                    ? `
                                    <a href="./create-recipe.html?id=${encodeURIComponent(recipe.id)}" class="btn btn-soft">${ICONS.edit} Edit</a>
                                    <button type="button" class="btn btn-danger-outline" id="deleteRecipeBtn">${ICONS.trash} Delete</button>
                                    `
                    : ""
                }
                        </div>
                    </div>
                </section>

                <section class="detail-body-grid">
                    <div class="card">
                        <h2 class="card-title">Ingredients (${ingredients.length})</h2>
                        <ul class="ingredients-list" id="ingredientsList">
                            ${ingredients.length
                    ? ingredients
                        .map(
                            (item) => `
                                        <li>
                                            <input type="checkbox" aria-label="Check ingredient">
                                            <span>${RH.escapeHtml(item)}</span>
                                        </li>`
                        )
                        .join("")
                    : "<li><span>No ingredients listed.</span></li>"
                }
                        </ul>
                    </div>

                    <div class="card">
                        <h2 class="card-title">Step-by-Step Instructions (${instructions.length} steps)</h2>
                        <ol class="steps-list">
                            ${instructions.length
                    ? instructions
                        .map(
                            (step, i) => `
                                        <li>
                                            <span class="step-badge">${i + 1}</span>
                                            <div class="step-text">${RH.escapeHtml(step)}</div>
                                        </li>`
                        )
                        .join("")
                    : "<li><span>No instructions listed.</span></li>"
                }
                        </ol>
                    </div>
                </section>

                <section class="card detail-comments-card" id="commentsSection">
                    <h2 class="card-title">Community Comments (<span id="commentTotalCount">0</span>)</h2>
                    <div id="commentFormWrap" class="comment-form-box"></div>
                    <div id="commentsList">
                        <p style="font-size:12px;color:var(--text-soft);">Loading comments...</p>
                    </div>
                </section>
            `;

            container.querySelectorAll("#ingredientsList input[type='checkbox']").forEach((cb) => {
                cb.addEventListener("change", () => cb.closest("li").classList.toggle("checked", cb.checked));
            });

            const likeBtn = document.getElementById("detailLikeBtn");
            likeBtn.addEventListener("click", async () => {
                const liked = await RH.recipes.toggleLike(recipe.id, likeBtn);
                if (liked === true) {
                    likeBtn.classList.remove("btn-outline");
                    likeBtn.classList.add("btn-accent");
                } else if (liked === false) {
                    likeBtn.classList.remove("btn-accent");
                    likeBtn.classList.add("btn-outline");
                }
            });

            document.getElementById("printRecipeBtn").addEventListener("click", () => window.print());
            document.getElementById("shareRecipeBtn").addEventListener("click", async () => {
                try {
                    await navigator.clipboard.writeText(window.location.href);
                    RH.showToast("Recipe link copied!", "success");
                } catch (_e) {
                    RH.showToast("Copy the URL from your address bar to share.", "info");
                }
            });

            const delBtn = document.getElementById("deleteRecipeBtn");
            if (delBtn) {
                delBtn.addEventListener("click", async () => {
                    const confirmed = await RH.confirmModal({
                        title: "Delete Recipe",
                        message: `Are you sure you want to permanently delete "${recipe.title}"?`,
                        confirmText: "Delete Recipe",
                        danger: true,
                    });
                    if (!confirmed) return;

                    try {
                        const { error: delErr } = await RH.supabase.from("recipes").delete().eq("id", recipe.id);
                        if (delErr) throw delErr;
                        if (recipe.image_path) {
                            await RH.storage.removeFile(
                                (cfg.STORAGE_BUCKETS && cfg.STORAGE_BUCKETS.RECIPES) || "recipe-images",
                                recipe.image_path
                            );
                        }
                        RH.showToast("Recipe deleted successfully.", "success");
                        setTimeout(() => {
                            window.location.href = "./my_recipe.html";
                        }, 600);
                    } catch (err) {
                        RH.showToast(err.message || "Could not delete recipe.", "error");
                    }
                });
            }

            const wrap = document.getElementById("commentFormWrap");
            const listEl = document.getElementById("commentsList");
            const totalEl = document.getElementById("commentTotalCount");
            let activeReplyCommentId = null;
            let supportsParentId = true;
            let localRepliesMap = readJsonStorage(STORAGE_REPLIES_KEY, {});

            function isMissingParentIdError(err) {
                const msg = String(err?.message || "").toLowerCase();
                return err?.code === "42703" || msg.includes("parent_id");
            }

            function renderCookBadge(userId) {
                return userId && userId === recipe.user_id
                    ? `<span class="badge badge-green comment-cook-badge">Cook</span>`
                    : "";
            }

            function renderSupabaseReplyHtml(r) {
                const a = r.profiles || {};
                const n = a.full_name || a.username || "Home Cook";
                const replyAuthorId = a.id || r.user_id || "";
                const replyProfileHref = replyAuthorId
                    ? `./profile.html?id=${encodeURIComponent(replyAuthorId)}`
                    : `./profile.html?cook=${encodeURIComponent(n)}`;
                const canDelete =
                    RH.auth.isLoggedIn() &&
                    (RH.auth.user.id === r.user_id || RH.auth.isAdmin());
                const timeLabel = r.created_at ? RH.formatTimeAgo(r.created_at) : (r.date || "just now");
                const avatarHtml = r.isLocalFallback
                    ? (r.avatar
                        ? `<img src="${RH.escapeHtml(r.avatar)}" alt="${RH.escapeHtml(n)}" class="comment-avatar comment-avatar-sm">`
                        : `<div class="comment-avatar comment-avatar-sm">${RH.escapeHtml((n || "G").charAt(0).toUpperCase())}</div>`)
                    : RH.renderAvatarHtml(a, "comment-avatar comment-avatar-sm");

                return `
                    <div class="comment-reply-item">
                        <a href="${RH.escapeHtml(replyProfileHref)}" aria-label="View ${RH.escapeHtml(n)}'s profile">${avatarHtml}</a>
                        <div class="comment-body">
                            <div class="comment-head">
                                <a href="${RH.escapeHtml(replyProfileHref)}" class="comment-author-link"><strong>${RH.escapeHtml(n)}</strong></a>
                                ${renderCookBadge(replyAuthorId)}
                                <small>${RH.escapeHtml(timeLabel)}</small>
                            </div>
                            <p class="comment-text">${RH.escapeHtml(r.content || r.text || "")}</p>
                            ${canDelete
                                ? `<div class="comment-actions">
                                    <button type="button" class="text-action-btn danger ui-icon-inline" ${r.isLocalFallback ? `data-sb-delete-local-reply="${RH.escapeHtml(r.id)}" data-reply-parent="${RH.escapeHtml(r.parentKey)}"` : `data-sb-delete-comment="${RH.escapeHtml(r.id)}"`}>${ICONS.trash} Delete</button>
                                   </div>`
                                : ""
                            }
                        </div>
                    </div>`;
            }

            const loadComments = async () => {
                let comments = null;
                let cErr = null;

                if (supportsParentId) {
                    const res = await RH.supabase
                        .from("comments")
                        .select(`id, content, user_id, parent_id, created_at, profiles ( id, username, full_name, avatar_url )`)
                        .eq("recipe_id", recipe.id)
                        .order("created_at", { ascending: false });
                    if (res.error && isMissingParentIdError(res.error)) {
                        supportsParentId = false;
                    } else {
                        comments = res.data;
                        cErr = res.error;
                    }
                }

                if (!supportsParentId) {
                    const res = await RH.supabase
                        .from("comments")
                        .select(`id, content, user_id, created_at, profiles ( id, username, full_name, avatar_url )`)
                        .eq("recipe_id", recipe.id)
                        .order("created_at", { ascending: false });
                    comments = res.data;
                    cErr = res.error;
                }

                if (cErr) {
                    listEl.innerHTML = `<p style="color:var(--danger);font-size:12px;">Could not load comments.</p>`;
                    return;
                }

                const rows = comments || [];
                const topLevel = [];
                const repliesByParent = new Map();

                if (supportsParentId) {
                    rows.forEach((row) => {
                        if (row.parent_id) {
                            const list = repliesByParent.get(row.parent_id) || [];
                            list.push(row);
                            repliesByParent.set(row.parent_id, list);
                        } else {
                            topLevel.push(row);
                        }
                    });
                    // Show replies oldest-first inside each thread
                    repliesByParent.forEach((list) => {
                        list.sort((x, y) => new Date(x.created_at) - new Date(y.created_at));
                    });
                } else {
                    rows.forEach((row) => topLevel.push(row));
                    localRepliesMap = readJsonStorage(STORAGE_REPLIES_KEY, {});
                    topLevel.forEach((row) => {
                        const fallbackList = Array.isArray(localRepliesMap[row.id]) ? localRepliesMap[row.id] : [];
                        if (fallbackList.length) {
                            repliesByParent.set(
                                row.id,
                                fallbackList.map((item) => ({
                                    id: item.id,
                                    user_id: item.user_id || "",
                                    parentKey: row.id,
                                    text: item.text,
                                    date: item.date,
                                    avatar: item.avatar || "",
                                    isLocalFallback: true,
                                    profiles: { id: item.user_id || "", full_name: item.author },
                                }))
                            );
                        }
                    });
                }

                let totalReplies = 0;
                repliesByParent.forEach((list) => { totalReplies += list.length; });
                totalEl.textContent = String(topLevel.length + totalReplies);

                if (!topLevel.length) {
                    listEl.innerHTML = `<p style="font-size:13px;color:var(--text-soft);padding:12px 0;">No comments yet. Be the first to share your thoughts!</p>`;
                    return;
                }

                const canReply = RH.auth.isLoggedIn();
                listEl.innerHTML = topLevel
                    .map((c) => {
                        const a = c.profiles || {};
                        const n = a.full_name || a.username || "Home Cook";
                        const commentAuthorId = a.id || c.user_id || "";
                        const commentProfileHref = commentAuthorId
                            ? `./profile.html?id=${encodeURIComponent(commentAuthorId)}`
                            : `./profile.html?cook=${encodeURIComponent(n)}`;
                        const canDelete =
                            RH.auth.isLoggedIn() &&
                            (RH.auth.user.id === c.user_id || RH.auth.isAdmin());
                        const replies = repliesByParent.get(c.id) || [];
                        const isReplying = activeReplyCommentId === c.id;
                        const isCook = RH.auth.isLoggedIn() && RH.auth.user.id === recipe.user_id;

                        return `
                            <article class="comment-item" data-comment-id="${RH.escapeHtml(c.id)}">
                                <a href="${RH.escapeHtml(commentProfileHref)}" aria-label="View ${RH.escapeHtml(n)}'s profile">${RH.renderAvatarHtml(a, "comment-avatar")}</a>
                                <div class="comment-body">
                                    <div class="comment-head">
                                        <a href="${RH.escapeHtml(commentProfileHref)}" class="comment-author-link"><strong>${RH.escapeHtml(n)}</strong></a>
                                        ${renderCookBadge(commentAuthorId)}
                                        <small>${RH.escapeHtml(RH.formatTimeAgo(c.created_at))}</small>
                                    </div>
                                    <p class="comment-text">${RH.escapeHtml(c.content)}</p>
                                    <div class="comment-actions">
                                        ${canReply
                                            ? `<button type="button" class="text-action-btn comment-reply-trigger" data-sb-reply-to="${RH.escapeHtml(c.id)}">${isCook ? "↩ Reply as Cook" : "↩ Reply"}</button>`
                                            : ""
                                        }
                                        ${canDelete
                                            ? `<button type="button" class="text-action-btn danger ui-icon-inline" data-sb-delete-comment="${RH.escapeHtml(c.id)}">${ICONS.trash} Delete</button>`
                                            : ""
                                        }
                                    </div>
                                    ${replies.length
                                        ? `<div class="comment-replies">${replies.map(renderSupabaseReplyHtml).join("")}</div>`
                                        : ""
                                    }
                                    ${isReplying && canReply
                                        ? `<form class="comment-reply-form" data-sb-reply-form="${RH.escapeHtml(c.id)}">
                                                <textarea class="form-control comment-reply-text" name="replyContent" rows="2" maxlength="1000" placeholder="Reply to ${RH.escapeHtml(n)}..." required></textarea>
                                                <div class="comment-reply-form-actions">
                                                    <button type="submit" class="btn btn-primary btn-sm">Send Reply</button>
                                                    <button type="button" class="btn btn-outline btn-sm" data-sb-cancel-reply>Cancel</button>
                                                </div>
                                           </form>`
                                        : ""
                                    }
                                </div>
                            </article>`;
                    })
                    .join("");

                // Bind reply toggle buttons
                listEl.querySelectorAll("[data-sb-reply-to]").forEach((btn) => {
                    btn.addEventListener("click", async () => {
                        const targetId = btn.dataset.sbReplyTo;
                        activeReplyCommentId = activeReplyCommentId === targetId ? null : targetId;
                        await loadComments();
                        if (activeReplyCommentId) {
                            const box = listEl.querySelector(`[data-sb-reply-form="${CSS.escape(targetId)}"] textarea`);
                            if (box) box.focus();
                        }
                    });
                });

                // Bind cancel buttons
                listEl.querySelectorAll("[data-sb-cancel-reply]").forEach((btn) => {
                    btn.addEventListener("click", async () => {
                        activeReplyCommentId = null;
                        await loadComments();
                    });
                });

                // Bind reply submit forms
                listEl.querySelectorAll("[data-sb-reply-form]").forEach((form) => {
                    form.addEventListener("submit", async (e) => {
                        e.preventDefault();
                        const parentId = form.dataset.sbReplyForm;
                        const textarea = form.querySelector('textarea[name="replyContent"]');
                        const content = textarea ? textarea.value.trim() : "";
                        if (!content) return;

                        if (supportsParentId) {
                            const { error: rErr } = await RH.supabase.from("comments").insert({
                                recipe_id: recipe.id,
                                user_id: RH.auth.user.id,
                                parent_id: parentId,
                                content,
                            });
                            if (rErr && isMissingParentIdError(rErr)) {
                                supportsParentId = false;
                            } else if (rErr) {
                                RH.showToast(rErr.message || "Could not post reply.", "error");
                                return;
                            } else {
                                activeReplyCommentId = null;
                                RH.showToast("Reply posted!", "success");
                                await loadComments();
                                return;
                            }
                        }

                        // Fallback when parent_id column hasn't been added in Supabase yet
                        const profile = RH.auth.profile || {};
                        const authorName =
                            profile.full_name ||
                            profile.username ||
                            RH.auth.user.email?.split("@")[0] ||
                            "Home Cook";
                        const list = Array.isArray(localRepliesMap[parentId]) ? localRepliesMap[parentId] : [];
                        list.push({
                            id: `reply-${Date.now()}`,
                            user_id: RH.auth.user.id,
                            author: authorName,
                            avatar: profile.avatar_url || "",
                            date: "just now",
                            text: content,
                        });
                        localRepliesMap[parentId] = list;
                        writeJsonStorage(STORAGE_REPLIES_KEY, localRepliesMap);
                        activeReplyCommentId = null;
                        RH.showToast("Reply posted!", "success");
                        await loadComments();
                    });
                });

                // Bind Supabase comment/reply delete buttons
                listEl.querySelectorAll("[data-sb-delete-comment]").forEach((btn) => {
                    btn.addEventListener("click", async () => {
                        const targetId = btn.dataset.sbDeleteComment;
                        const { error: dErr } = await RH.supabase.from("comments").delete().eq("id", targetId);
                        if (dErr) {
                            RH.showToast(dErr.message || "Could not delete comment.", "error");
                            return;
                        }
                        if (activeReplyCommentId === targetId) activeReplyCommentId = null;
                        RH.showToast("Comment removed.", "info");
                        await loadComments();
                    });
                });

                // Bind fallback local reply delete buttons
                listEl.querySelectorAll("[data-sb-delete-local-reply]").forEach((btn) => {
                    btn.addEventListener("click", async () => {
                        const replyId = btn.dataset.sbDeleteLocalReply;
                        const parentKey = btn.dataset.replyParent;
                        const list = Array.isArray(localRepliesMap[parentKey]) ? localRepliesMap[parentKey] : [];
                        localRepliesMap[parentKey] = list.filter((item) => item.id !== replyId);
                        writeJsonStorage(STORAGE_REPLIES_KEY, localRepliesMap);
                        RH.showToast("Reply removed.", "info");
                        await loadComments();
                    });
                });
            };

            if (!RH.auth.isLoggedIn()) {
                const next = encodeURIComponent(window.location.pathname + window.location.search);
                wrap.innerHTML = `
                    <div class="alert alert-info" style="margin-bottom:0;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                        <span>Log in to share a tip or leave a comment.</span>
                        <a href="./login.html?next=${next}" class="btn btn-primary btn-sm">Log in</a>
                    </div>`;
            } else {
                wrap.innerHTML = `
                    <form id="newCommentForm">
                        <div class="form-group" style="margin-bottom:10px;">
                            <label for="commentInput" class="form-label">Add a comment or cooking tip</label>
                            <textarea id="commentInput" class="form-control" rows="3" maxlength="2000" required></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary btn-sm">Post Comment</button>
                    </form>`;
                document.getElementById("newCommentForm").addEventListener("submit", async (e) => {
                    e.preventDefault();
                    const input = document.getElementById("commentInput");
                    const content = input.value.trim();
                    if (!content) return;
                    const { error: iErr } = await RH.supabase.from("comments").insert({
                        recipe_id: recipe.id,
                        user_id: RH.auth.user.id,
                        content,
                    });
                    if (iErr) {
                        RH.showToast(iErr.message || "Could not post comment.", "error");
                        return;
                    }
                    input.value = "";
                    RH.showToast("Comment posted!", "success");
                    await loadComments();
                });
            }

            await loadComments();
            bindSmartBackButtons();
        } catch (err) {
            console.error("Recipe detail error:", err);
            const fallback = getAllRecipes().find((r) => r.id === recipeId);
            if (fallback) {
                renderStandaloneRecipe(container, fallback);
            } else {
                renderNotFound(container, recipeId);
            }
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        initMobileNav();

        const container = document.getElementById("recipeDetailContainer");
        if (!container) return;

        const params = new URLSearchParams(window.location.search);
        const recipeId = params.get("id");
        const RH = window.RecipeHub;

        if (RH && typeof RH.isConfigured === "function" && RH.isConfigured()) {
            runSupabaseDetail(RH, container, recipeId);
            return;
        }

        if (!recipeId) {
            renderStandaloneRecipe(container, LOCAL_RECIPES[0]);
            return;
        }

        const matched = getAllRecipes().find((r) => r.id === recipeId);
        if (matched) {
            renderStandaloneRecipe(container, matched);
        } else {
            renderNotFound(container, recipeId);
        }
    });
})();