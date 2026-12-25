/* ============================================================
   RecipeHub - Recipe Details Page Logic (recipe-detail.js)
   Full recipe view, like toggle, comments CRUD, owner/admin controls, report modal
   ============================================================ */

document.addEventListener("DOMContentLoaded", async () => {
    const RH = window.RecipeHub;
    const cfg = window.RECIPEHUB_CONFIG || {};
    await RH.auth.init();

    const container = document.getElementById("recipeDetailContainer");
    const recipeId = RH.getQueryParam("id");

    if (!RH.isConfigured()) {
        RH.renderSetupNotice(container);
        return;
    }

    if (!recipeId) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🍽️</div>
                <h3>Recipe Not Specified</h3>
                <p>Choose a recipe from our collection to view its ingredients and cooking steps.</p>
                <a href="./explore_recipes.html" class="btn btn-primary">Explore Recipes</a>
            </div>`;
        return;
    }

    let recipe = null;
    let isLiked = false;
    let likeCount = 0;

    async function loadRecipe() {
        try {
            const { data, error } = await RH.supabase
                .from("recipes")
                .select(`
                    *,
                    profiles ( id, username, full_name, avatar_url, bio, favorite_cuisine ),
                    likes ( count )
                `)
                .eq("id", recipeId)
                .maybeSingle();

            if (error) throw error;
            if (!data) {
                container.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-icon">😕</div>
                        <h3>Recipe Not Found</h3>
                        <p>This recipe may have been removed or is not publicly available.</p>
                        <a href="./explore_recipes.html" class="btn btn-primary">Browse All Recipes</a>
                    </div>`;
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

            renderRecipe();
            await loadComments();
        } catch (err) {
            console.error("Recipe detail error:", err);
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">⚠️</div>
                    <h3>Could Not Load Recipe</h3>
                    <p>${RH.escapeHtml(err.message || "Unexpected error.")}</p>
                    <a href="./explore_recipes.html" class="btn btn-outline">Back to Explore</a>
                </div>`;
        }
    }

    function normalizeList(raw) {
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
    }

    function renderRecipe() {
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
            <nav class="breadcrumb" aria-label="Breadcrumb">
                <a href="./index.html">Home</a>
                <span>›</span>
                <a href="./explore_recipes.html">Explore</a>
                <span>›</span>
                <a href="./explore_recipes.html?category=${encodeURIComponent(recipe.category)}">${RH.escapeHtml(recipe.category)}</a>
                <span>›</span>
                <span>${RH.escapeHtml(recipe.title)}</span>
            </nav>

            <section class="detail-hero">
                <div class="detail-image-wrap">
                    <img src="${RH.escapeHtml(imageUrl)}" alt="${RH.escapeHtml(recipe.title)}"
                         onerror="this.onerror=null;this.src='${RH.PLACEHOLDER_RECIPE_IMAGE}';">
                </div>

                <div class="detail-info">
                    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                        <span class="badge badge-orange">${RH.escapeHtml(recipe.category)}</span>
                        <span class="badge ${RH.difficultyBadgeClass(recipe.difficulty)}">${RH.escapeHtml(recipe.difficulty)}</span>
                        ${recipe.status !== "published" ? `<span class="badge ${RH.statusBadgeClass(recipe.status)}">${RH.escapeHtml(recipe.status)}</span>` : ""}
                        ${recipe.is_featured ? `<span class="badge badge-gold">★ Featured</span>` : ""}
                    </div>

                    <h1>${RH.escapeHtml(recipe.title)}</h1>
                    <p class="detail-desc">${RH.escapeHtml(recipe.description)}</p>

                    <div class="detail-meta-grid">
                        <div class="meta-box">
                            <small>Prep Time</small>
                            <strong>${RH.escapeHtml(RH.formatDuration(recipe.prep_time))}</strong>
                        </div>
                        <div class="meta-box">
                            <small>Cook Time</small>
                            <strong>${RH.escapeHtml(RH.formatDuration(recipe.cook_time))}</strong>
                        </div>
                        <div class="meta-box">
                            <small>Total Time</small>
                            <strong>${RH.escapeHtml(RH.formatDuration(totalTime))}</strong>
                        </div>
                        <div class="meta-box">
                            <small>Servings</small>
                            <strong>${Number(recipe.servings) || 1} servings</strong>
                        </div>
                    </div>

                    <div class="detail-author-card">
                        ${RH.renderAvatarHtml(author, "author-fallback")}
                        <div>
                            <strong style="display:block;font-size:13px;">${RH.escapeHtml(authorName)}</strong>
                            <small style="color:var(--text-soft);font-size:11px;">
                                Shared ${RH.escapeHtml(RH.formatDate(recipe.created_at))}
                                ${author.favorite_cuisine ? ` · Loves ${RH.escapeHtml(author.favorite_cuisine)}` : ""}
                            </small>
                        </div>
                    </div>

                    <div class="detail-actions">
                        <button type="button" class="btn ${isLiked ? "btn-accent" : "btn-outline"} ${isLiked ? "liked" : ""}" id="detailLikeBtn">
                            <span data-like-heart>${isLiked ? "♥" : "♡"}</span>
                            <span>Like (<span data-like-count>${likeCount}</span>)</span>
                        </button>
                        <button type="button" class="btn btn-outline" id="printRecipeBtn">🖨 Print</button>
                        <button type="button" class="btn btn-outline" id="reportRecipeBtn">🚩 Report</button>
                        ${
                            canManage
                                ? `
                                <a href="./create-recipe.html?id=${encodeURIComponent(recipe.id)}" class="btn btn-soft">✏️ Edit</a>
                                <button type="button" class="btn btn-danger-outline" id="deleteRecipeBtn">🗑 Delete</button>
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
                        ${
                            ingredients.length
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
                    <h2 class="card-title">Instructions (${instructions.length} steps)</h2>
                    <ol class="steps-list">
                        ${
                            instructions.length
                                ? instructions
                                      .map(
                                          (step, i) => `
                                    <li>
                                        <span class="step-badge">${i + 1}</span>
                                        <div style="font-size:13px;line-height:1.7;color:var(--text);">${RH.escapeHtml(step)}</div>
                                    </li>`
                                      )
                                      .join("")
                                : "<li><span>No instructions listed.</span></li>"
                        }
                    </ol>
                </div>
            </section>

            <section class="card" id="commentsSection">
                <h2 class="card-title">Community Comments (<span id="commentTotalCount">0</span>)</h2>

                <div id="commentFormWrap" style="margin-bottom:20px;"></div>
                <div id="commentsList">
                    <p style="font-size:12px;color:var(--text-soft);">Loading comments...</p>
                </div>
            </section>
        `;

        // Interactive ingredient checkboxes
        container.querySelectorAll("#ingredientsList input[type='checkbox']").forEach((cb) => {
            cb.addEventListener("change", () => {
                cb.closest("li").classList.toggle("checked", cb.checked);
            });
        });

        // Like button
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

        // Print
        document.getElementById("printRecipeBtn").addEventListener("click", () => window.print());

        // Report recipe
        document.getElementById("reportRecipeBtn").addEventListener("click", () => {
            openReportModal({
                targetType: "recipe",
                recipeId: recipe.id,
                commentId: null,
                snapshot: `Recipe: ${recipe.title}`,
            });
        });

        // Delete recipe (owner/admin)
        const delBtn = document.getElementById("deleteRecipeBtn");
        if (delBtn) {
            delBtn.addEventListener("click", async () => {
                const confirmed = await RH.confirmModal({
                    title: "Delete Recipe",
                    message: `Are you sure you want to permanently delete "${recipe.title}"? This will also remove its comments and likes.`,
                    confirmText: "Delete Recipe",
                    danger: true,
                });
                if (!confirmed) return;

                try {
                    const { error } = await RH.supabase.from("recipes").delete().eq("id", recipe.id);
                    if (error) throw error;
                    if (recipe.image_path) {
                        await RH.storage.removeFile(
                            (cfg.STORAGE_BUCKETS && cfg.STORAGE_BUCKETS.RECIPES) || "recipe-images",
                            recipe.image_path
                        );
                    }
                    RH.showToast("Recipe deleted successfully.", "success");
                    setTimeout(() => {
                        window.location.href = RH.auth.isAdmin() && RH.auth.user.id !== recipe.user_id
                            ? "./admin/recipes.html"
                            : "./my_recipe.html";
                    }, 600);
                } catch (err) {
                    RH.showToast(err.message || "Could not delete recipe.", "error");
                }
            });
        }

        renderCommentForm();
    }

    function renderCommentForm() {
        const wrap = document.getElementById("commentFormWrap");
        if (!wrap) return;

        if (!RH.auth.isLoggedIn()) {
            const next = encodeURIComponent(window.location.pathname + window.location.search);
            wrap.innerHTML = `
                <div class="alert alert-info" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                    <span>Want to share a tip or leave a comment? Log in to join the conversation.</span>
                    <a href="./login.html?next=${next}" class="btn btn-primary btn-sm">Log in</a>
                </div>`;
            return;
        }

        wrap.innerHTML = `
            <form id="newCommentForm">
                <div class="form-group" style="margin-bottom:10px;">
                    <label for="commentInput" class="form-label">Add a comment or cooking tip</label>
                    <textarea id="commentInput" class="form-control" rows="3" maxlength="2000"
                              placeholder="Tell the chef what you loved or share your variation..." required></textarea>
                </div>
                <button type="submit" class="btn btn-primary btn-sm" id="commentSubmitBtn">Post Comment</button>
            </form>
        `;

        const form = document.getElementById("newCommentForm");
        const input = document.getElementById("commentInput");
        const submitBtn = document.getElementById("commentSubmitBtn");

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const content = input.value.trim();
            if (!content) return;

            RH.setButtonLoading(submitBtn, true, "Posting...");
            try {
                const { error } = await RH.supabase.from("comments").insert({
                    recipe_id: recipe.id,
                    user_id: RH.auth.user.id,
                    content,
                });
                if (error) throw error;
                input.value = "";
                RH.showToast("Comment posted!", "success");
                await loadComments();
            } catch (err) {
                RH.showToast(err.message || "Could not post comment.", "error");
            } finally {
                RH.setButtonLoading(submitBtn, false);
            }
        });
    }

    async function loadComments() {
        const listEl = document.getElementById("commentsList");
        const totalEl = document.getElementById("commentTotalCount");
        if (!listEl) return;

        const { data: comments, error } = await RH.supabase
            .from("comments")
            .select(`
                id, content, user_id, created_at,
                profiles ( id, username, full_name, avatar_url )
            `)
            .eq("recipe_id", recipe.id)
            .order("created_at", { ascending: false });

        if (error) {
            listEl.innerHTML = `<p style="color:var(--danger);font-size:12px;">Could not load comments: ${RH.escapeHtml(error.message)}</p>`;
            return;
        }

        const rows = comments || [];
        if (totalEl) totalEl.textContent = String(rows.length);

        if (rows.length === 0) {
            listEl.innerHTML = `<p style="font-size:13px;color:var(--text-soft);padding:12px 0;">No comments yet. Be the first to share your thoughts!</p>`;
            return;
        }

        listEl.innerHTML = rows
            .map((c) => {
                const author = c.profiles || {};
                const name = author.full_name || author.username || "Home Cook";
                const canDelete =
                    RH.auth.isLoggedIn() && (RH.auth.user.id === c.user_id || RH.auth.isAdmin());

                return `
                    <article class="comment-item">
                        ${RH.renderAvatarHtml(author, "comment-avatar")}
                        <div class="comment-body">
                            <div class="comment-head">
                                <strong>${RH.escapeHtml(name)}</strong>
                                <small>${RH.escapeHtml(RH.formatTimeAgo(c.created_at))}</small>
                            </div>
                            <p class="comment-text">${RH.escapeHtml(c.content)}</p>
                            <div class="comment-actions">
                                <button type="button" class="text-action-btn"
                                        data-report-comment="${RH.escapeHtml(c.id)}"
                                        data-comment-snapshot="${RH.escapeHtml(c.content.slice(0, 140))}">
                                    🚩 Report
                                </button>
                                ${
                                    canDelete
                                        ? `<button type="button" class="text-action-btn danger" data-delete-comment="${RH.escapeHtml(c.id)}">🗑 Delete</button>`
                                        : ""
                                }
                            </div>
                        </div>
                    </article>`;
            })
            .join("");

        listEl.querySelectorAll("[data-delete-comment]").forEach((btn) => {
            btn.addEventListener("click", async () => {
                const ok = await RH.confirmModal({
                    title: "Delete Comment",
                    message: "Remove this comment permanently?",
                    confirmText: "Delete",
                    danger: true,
                });
                if (!ok) return;

                try {
                    const { error: delErr } = await RH.supabase
                        .from("comments")
                        .delete()
                        .eq("id", btn.dataset.deleteComment);
                    if (delErr) throw delErr;
                    RH.showToast("Comment deleted.", "success");
                    await loadComments();
                } catch (err) {
                    RH.showToast(err.message || "Could not delete comment.", "error");
                }
            });
        });

        listEl.querySelectorAll("[data-report-comment]").forEach((btn) => {
            btn.addEventListener("click", () => {
                openReportModal({
                    targetType: "comment",
                    recipeId: recipe.id,
                    commentId: btn.dataset.reportComment,
                    snapshot: btn.dataset.commentSnapshot || "",
                });
            });
        });
    }

    function openReportModal(target) {
        if (!RH.auth.isLoggedIn()) {
            RH.showToast("Please log in to submit a report.", "info");
            return;
        }

        const reasons = (cfg.REPORT_REASONS || ["Inappropriate content", "Spam", "Other"])
            .map((r) => `<option value="${RH.escapeHtml(r)}">${RH.escapeHtml(r)}</option>`)
            .join("");

        const backdrop = document.createElement("div");
        backdrop.className = "modal-backdrop open";
        backdrop.innerHTML = `
            <div class="modal-dialog" role="dialog" aria-modal="true">
                <div class="modal-header">
                    <h3>Report ${target.targetType === "recipe" ? "Recipe" : "Comment"}</h3>
                    <button type="button" class="modal-close" data-close aria-label="Close">×</button>
                </div>
                <form id="reportSubmitForm">
                    <div class="modal-body">
                        <p style="margin-bottom:14px;">Help keep RecipeHub safe and welcoming. Our admins will review your report promptly.</p>
                        <div class="form-group">
                            <label class="form-label" for="reportReason">Reason</label>
                            <select id="reportReason" class="form-control" required>${reasons}</select>
                        </div>
                        <div class="form-group" style="margin-bottom:0;">
                            <label class="form-label" for="reportDetails">Additional details (optional)</label>
                            <textarea id="reportDetails" class="form-control" rows="3" maxlength="500"
                                      placeholder="Explain why this content should be reviewed..."></textarea>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-outline btn-sm" data-close>Cancel</button>
                        <button type="submit" class="btn btn-danger btn-sm" id="reportSendBtn">Submit Report</button>
                    </div>
                </form>
            </div>
        `;

        const close = () => backdrop.remove();
        backdrop.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", close));
        backdrop.addEventListener("click", (e) => {
            if (e.target === backdrop) close();
        });

        backdrop.querySelector("#reportSubmitForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const sendBtn = backdrop.querySelector("#reportSendBtn");
            RH.setButtonLoading(sendBtn, true, "Submitting...");
            try {
                const { error } = await RH.supabase.from("reports").insert({
                    reporter_id: RH.auth.user.id,
                    target_type: target.targetType,
                    recipe_id: target.recipeId,
                    comment_id: target.commentId,
                    target_snapshot: target.snapshot,
                    reason: backdrop.querySelector("#reportReason").value,
                    details: backdrop.querySelector("#reportDetails").value.trim(),
                    status: "pending",
                });
                if (error) throw error;
                RH.showToast("Report submitted. Thank you for helping our community.", "success");
                close();
            } catch (err) {
                RH.showToast(err.message || "Could not submit report.", "error");
                RH.setButtonLoading(sendBtn, false);
            }
        });

        document.body.appendChild(backdrop);
    }

    await loadRecipe();
});
