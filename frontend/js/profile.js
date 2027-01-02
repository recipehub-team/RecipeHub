/* ============================================================
   RecipeHub - User Profile Page Logic (profile.js)
   Edit profile, upload avatar, view liked recipes, change password
   ============================================================ */

document.addEventListener("DOMContentLoaded", async () => {
    const profileForm = document.getElementById("profileUpdateForm");
    if (!profileForm && !document.querySelector(".profile-modern-shell")) return;

    const RH = window.RecipeHub;
    const cfg = window.RECIPEHUB_CONFIG || {};
    const useSupabase = Boolean(RH && typeof RH.isConfigured === "function" && RH.isConfigured());

    const avatarPreviewWrap = document.getElementById("profileAvatarWrap");
    const avatarInput = document.getElementById("avatarFileInput");
    const uploadAvatarBtn = document.getElementById("uploadAvatarBtn");
    const coverImg = document.getElementById("profileCoverImg");
    const coverInput = document.getElementById("coverFileInput");
    const uploadCoverBtn = document.getElementById("uploadCoverBtn");
    const removeCoverBtn = document.getElementById("removeCoverBtn");

    function getCoverStorageKey(identifier) {
        const keyPart = String(identifier || "default").trim().toLowerCase();
        return `recipehub_cover_${keyPart}`;
    }

    function readSavedCover(identifier) {
        try {
            return localStorage.getItem(getCoverStorageKey(identifier)) || "";
        } catch (_e) {
            return "";
        }
    }

    function writeSavedCover(identifier, dataUrl) {
        const key = getCoverStorageKey(identifier);
        if (dataUrl) {
            localStorage.setItem(key, dataUrl);
        } else {
            localStorage.removeItem(key);
        }
    }

    function applyCoverImage(src) {
        if (!coverImg) return;
        if (src) {
            coverImg.src = src;
            coverImg.classList.remove("hidden");
            if (removeCoverBtn) removeCoverBtn.classList.remove("hidden");
        } else {
            coverImg.removeAttribute("src");
            coverImg.classList.add("hidden");
            if (removeCoverBtn) removeCoverBtn.classList.add("hidden");
        }
    }

    function readCoverFileAsDataUrl(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error("Could not read image file."));
            reader.onload = () => {
                const rawUrl = String(reader.result || "");
                if (!rawUrl || file.type === "image/gif") {
                    resolve(rawUrl);
                    return;
                }
                const img = new Image();
                img.onerror = () => resolve(rawUrl);
                img.onload = () => {
                    try {
                        const maxW = 1400;
                        const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
                        const canvas = document.createElement("canvas");
                        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
                        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
                        const ctx = canvas.getContext("2d");
                        if (!ctx) {
                            resolve(rawUrl);
                            return;
                        }
                        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                        resolve(canvas.toDataURL("image/jpeg", 0.82));
                    } catch (_e) {
                        resolve(rawUrl);
                    }
                };
                img.src = rawUrl;
            };
            reader.readAsDataURL(file);
        });
    }

    function bindCoverUpload(identifier, initialCover) {
        applyCoverImage(initialCover || (!useSupabase && readSavedCover(identifier)));
        if (!uploadCoverBtn || !coverInput) return;

        uploadCoverBtn.addEventListener("click", () => coverInput.click());
        coverInput.addEventListener("change", async () => {
            const file = coverInput.files && coverInput.files[0];
            if (!file) return;
            if (!file.type || !file.type.startsWith("image/")) {
                if (RH && RH.showToast) RH.showToast("Please choose an image file.", "error");
                coverInput.value = "";
                return;
            }
            if (file.size > 5 * 1024 * 1024) {
                if (RH && RH.showToast) RH.showToast("Cover image must be 5 MB or smaller.", "error");
                coverInput.value = "";
                return;
            }
            uploadCoverBtn.disabled = true;
            let coverSaved = false;
            try {
                if (useSupabase) {
                    const oldPath = RH.auth.profile?.cover_path;
                    const uploaded = await RH.storage.uploadAvatar(identifier, file);
                    const { data, error } = await RH.supabase
                        .from("profiles")
                        .update({ cover_url: uploaded.url, cover_path: uploaded.path })
                        .eq("id", identifier)
                        .select()
                        .single();
                    if (error) throw error;

                    profile = data;
                    RH.auth.profile = data;
                    applyCoverImage(data.cover_url);
                    coverSaved = true;

                    if (oldPath) {
                        const { error: removeError } = await RH.storage.removeFile(
                            (cfg.STORAGE_BUCKETS && cfg.STORAGE_BUCKETS.AVATARS) || "avatars",
                            oldPath
                        );
                        if (removeError) {
                            RH.showToast("Cover photo updated, but the old image could not be removed.", "error");
                            return;
                        }
                    }
                } else {
                    const dataUrl = await readCoverFileAsDataUrl(file);
                    writeSavedCover(identifier, dataUrl);
                    applyCoverImage(dataUrl);
                }
                if (RH && RH.showToast) RH.showToast("Cover photo updated!", "success");
            } catch (error) {
                if (RH && RH.showToast) {
                    const message = coverSaved
                        ? "Cover photo updated, but the old image could not be removed."
                        : error.message || "Could not save cover photo. Try a smaller image.";
                    RH.showToast(message, "error");
                }
            } finally {
                coverInput.value = "";
                uploadCoverBtn.disabled = false;
            }
        });

        if (removeCoverBtn) {
            removeCoverBtn.addEventListener("click", async () => {
                if (useSupabase) {
                    removeCoverBtn.disabled = true;
                    let coverRemoved = false;
                    try {
                        const oldPath = RH.auth.profile?.cover_path;
                        const { data, error } = await RH.supabase
                            .from("profiles")
                            .update({ cover_url: null, cover_path: null })
                            .eq("id", identifier)
                            .select()
                            .single();
                        if (error) throw error;

                        profile = data;
                        RH.auth.profile = data;
                        applyCoverImage("");
                        coverRemoved = true;
                        if (oldPath) {
                            const { error: removeError } = await RH.storage.removeFile(
                                (cfg.STORAGE_BUCKETS && cfg.STORAGE_BUCKETS.AVATARS) || "avatars",
                                oldPath
                            );
                            if (removeError) {
                                RH.showToast("Cover removed, but its stored image could not be deleted.", "error");
                                return;
                            }
                        }
                        RH.showToast("Cover photo removed.", "info");
                    } catch (error) {
                        const message = coverRemoved
                            ? "Cover removed, but its stored image could not be deleted."
                            : error.message || "Could not remove the cover photo.";
                        RH.showToast(message, "error");
                    } finally {
                        removeCoverBtn.disabled = false;
                    }
                    return;
                }

                try {
                    writeSavedCover(identifier, "");
                } catch (_e) {
                    // Ignore storage errors
                }
                applyCoverImage("");
                if (RH && RH.showToast) RH.showToast("Cover photo removed.", "info");
            });
        }
    }

    const sidebarName = document.getElementById("profileSidebarName");
    const sidebarUsername = document.getElementById("profileSidebarUsername");
    const sidebarRole = document.getElementById("profileSidebarRole");
    const sidebarJoined = document.getElementById("profileSidebarJoined");
    const sidebarCuisine = document.getElementById("profileSidebarCuisine");
    const sidebarBio = document.getElementById("profileSidebarBio");
    const coverControls = document.getElementById("profileCoverControls");
    const heroActions = document.getElementById("profileHeroActions");
    const statMyRecipes = document.getElementById("profileStatRecipes");
    const statMyLikes = document.getElementById("profileStatLikes");
    const statRecipesLabel = document.getElementById("profileStatRecipesLabel");
    const statLikesLabel = document.getElementById("profileStatLikesLabel");
    const panelTitle = document.getElementById("profilePanelTitle");
    const panelDesc = document.getElementById("profilePanelDesc");

    const fullNameInput = document.getElementById("profileFullName");
    const usernameInput = document.getElementById("profileUsername");
    const emailInput = document.getElementById("profileEmail");
    const cuisineInput = document.getElementById("profileCuisine");
    const bioInput = document.getElementById("profileBio");
    const profileAlert = document.getElementById("profileAlert");
    const saveProfileBtn = document.getElementById("saveProfileBtn");

    const likedGrid = document.getElementById("likedRecipesGrid");

    const params = new URLSearchParams(window.location.search);
    const viewUserId = (params.get("id") || "").trim();
    const viewCookName = (params.get("cook") || "").trim();

    function enterPublicViewUi(displayName, chatHref) {
        if (coverControls) coverControls.classList.add("hidden");
        if (uploadAvatarBtn) uploadAvatarBtn.classList.add("hidden");
        if (heroActions) {
            const safeChatHref = chatHref && RH && RH.escapeHtml ? RH.escapeHtml(chatHref) : chatHref;
            heroActions.innerHTML = `
                ${safeChatHref ? `<a href="${safeChatHref}" class="btn btn-primary btn-sm">💬 Chat with Cook</a>` : ""}
                <a href="./explore_recipes.html" class="btn btn-outline btn-sm">← Explore Recipes</a>
            `;
        }
        if (statRecipesLabel) statRecipesLabel.textContent = "Recipes Shared";
        if (statLikesLabel) statLikesLabel.textContent = "Total Likes";
        if (panelTitle) panelTitle.textContent = "Shared Recipes";
        if (panelDesc) panelDesc.textContent = `Published dishes by ${displayName}.`;
        document.title = `${displayName} | RecipeHub`;
    }

    function renderCookMeta(cuisine, bio) {
        if (sidebarCuisine) {
            if (cuisine) {
                sidebarCuisine.textContent = `Favorite cuisine: ${cuisine}`;
                sidebarCuisine.classList.remove("hidden");
            } else {
                sidebarCuisine.textContent = "";
                sidebarCuisine.classList.add("hidden");
            }
        }
        if (sidebarBio) {
            if (bio) {
                sidebarBio.textContent = bio;
                sidebarBio.classList.remove("hidden");
            } else {
                sidebarBio.textContent = "";
                sidebarBio.classList.add("hidden");
            }
        }
    }

    function renderCookNotFound(label) {
        const guardContainer = document.getElementById("guardContainer");
        if (!guardContainer) return;
        const safeLabel = RH && RH.escapeHtml ? RH.escapeHtml(label) : String(label);
        guardContainer.innerHTML = `
            <div class="card" style="max-width:540px;margin:32px auto;padding:40px 28px;text-align:center;">
                <div style="font-size:44px;margin-bottom:14px;" aria-hidden="true">👨‍🍳</div>
                <h2 style="font-size:22px;color:var(--dark-green);margin-bottom:10px;">Cook Profile Not Found</h2>
                <p style="font-size:14px;color:var(--text-soft);line-height:1.6;margin-bottom:24px;">
                    We couldn't find a profile matching "${safeLabel}".
                </p>
                <a href="./explore_recipes.html" class="btn btn-primary btn-sm">Explore Recipes</a>
            </div>
        `;
    }

    function renderLocalCookProfile(cookName) {
        const D = window.ChomEnData;
        const recipes = D && typeof D.getPublishedRecipes === "function" ? D.getPublishedRecipes() : [];
        const needle = cookName.toLowerCase();
        const authored = recipes.filter(
            (r) => r.author && String(r.author.name || "").trim().toLowerCase() === needle
        );

        const authorInfo = (authored[0] && authored[0].author) || {
            name: cookName,
            avatar: "./images/User.png",
            cuisine: "Home Cooking",
            date: "",
            note: "",
        };
        const displayName = authorInfo.name || cookName;
        const handle = displayName.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
        const likesMap = D && typeof D.getLikesMap === "function" ? D.getLikesMap() : {};
        const totalLikes = authored.reduce(
            (sum, r) => sum + (Number(r.likes) || 0) + (likesMap[r.id] ? 1 : 0),
            0
        );

        enterPublicViewUi(displayName, `./chat.html?cook=${encodeURIComponent(displayName)}`);
        applyCoverImage("");
        if (avatarPreviewWrap) {
            const safeAvatar = RH && RH.escapeHtml ? RH.escapeHtml(authorInfo.avatar || "./images/profile.png") : (authorInfo.avatar || "./images/profile.png");
            const safeName = RH && RH.escapeHtml ? RH.escapeHtml(displayName) : displayName;
            avatarPreviewWrap.innerHTML = `<img src="${safeAvatar}" alt="${safeName}" class="profile-avatar-lg">`;
        }
        if (sidebarName) sidebarName.textContent = displayName;
        if (sidebarUsername) sidebarUsername.textContent = handle ? `@${handle}` : "@home_cook";
        if (sidebarJoined) sidebarJoined.textContent = authorInfo.date ? `Active since ${authorInfo.date}` : "RecipeHub Cook";
        if (sidebarRole) {
            sidebarRole.className = "badge badge-green";
            sidebarRole.textContent = "Home Cook";
        }
        renderCookMeta(authorInfo.cuisine || "", authorInfo.note || "");
        if (statMyRecipes) statMyRecipes.textContent = String(authored.length);
        if (statMyLikes) statMyLikes.textContent = String(totalLikes);

        if (!likedGrid) return;
        if (!authored.length) {
            likedGrid.innerHTML = `
                <div class="empty-state" style="grid-column:1 / -1;">
                    <div class="empty-icon">🍳</div>
                    <h3>No Published Recipes Yet</h3>
                    <p>${RH.escapeHtml(displayName)} hasn't shared any published dishes yet.</p>
                    <a href="./explore_recipes.html" class="btn btn-primary btn-sm">Explore Recipes</a>
                </div>`;
            return;
        }

        const esc = D ? D.escapeHtml : RH.escapeHtml;
        const fmt = D ? D.formatDuration : RH.formatDuration;
        const diffCls = D ? D.difficultyBadgeClass : RH.difficultyBadgeClass;
        likedGrid.innerHTML = authored
            .map((r) => {
                const detailUrl = `./recipes.ditail.html?id=${encodeURIComponent(r.id)}`;
                const totalTime = (Number(r.prep_time) || 0) + (Number(r.cook_time) || 0);
                const likeCount = (Number(r.likes) || 0) + (likesMap[r.id] ? 1 : 0);
                return `
                    <article class="recipe-card">
                        <div class="recipe-card-media">
                            <a href="${detailUrl}" class="recipe-card-media-link">
                                <img src="${esc(r.image_url)}" alt="${esc(r.image_alt || r.title)}">
                            </a>
                            <span class="recipe-card-badge">${esc(r.category)}</span>
                        </div>
                        <div class="recipe-card-body">
                            <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
                                <span class="badge ${diffCls(r.difficulty)}">${esc(r.difficulty)}</span>
                            </div>
                            <h3 class="recipe-card-title"><a href="${detailUrl}">${esc(r.title)}</a></h3>
                            <p class="recipe-card-desc">${esc(r.description)}</p>
                            <div class="recipe-card-meta">
                                <span>${esc(fmt(totalTime))}</span>
                                <span>• ${Number(r.servings) || 1} servings</span>
                                <span>• ${likeCount} likes</span>
                            </div>
                        </div>
                    </article>`;
            })
            .join("");
    }

    async function renderSupabaseCookProfile(targetId) {
        await RH.auth.init();
        const { data: cookProfile, error: profErr } = await RH.supabase
            .from("profiles")
            .select("id, username, full_name, avatar_url, cover_url, bio, favorite_cuisine, role, created_at")
            .eq("id", targetId)
            .maybeSingle();

        if (profErr || !cookProfile) {
            renderCookNotFound(targetId);
            return;
        }

        const displayName = cookProfile.full_name || cookProfile.username || "Home Cook";
        enterPublicViewUi(displayName, `./chat.html?id=${encodeURIComponent(targetId)}`);
        applyCoverImage(cookProfile.cover_url || "");
        if (avatarPreviewWrap) {
            avatarPreviewWrap.innerHTML = RH.renderAvatarHtml(cookProfile, "profile-avatar-lg");
        }
        if (sidebarName) sidebarName.textContent = displayName;
        if (sidebarUsername) {
            sidebarUsername.textContent = cookProfile.username ? `@${cookProfile.username}` : "@home_cook";
        }
        if (sidebarJoined) {
            sidebarJoined.textContent = cookProfile.created_at
                ? `Joined ${RH.formatDate(cookProfile.created_at)}`
                : "RecipeHub Member";
        }
        if (sidebarRole) {
            if (cookProfile.role === "admin") {
                sidebarRole.className = "badge badge-orange";
                sidebarRole.innerHTML = `<svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg> Administrator`;
            } else {
                sidebarRole.className = "badge badge-green";
                sidebarRole.textContent = "Home Cook";
            }
        }
        renderCookMeta(cookProfile.favorite_cuisine || "", cookProfile.bio || "");

        const likedIds = RH.auth.isLoggedIn()
            ? await RH.recipes.getUserLikedIds(RH.auth.user.id)
            : new Set();

        const { data: cookRecipes, error: recErr } = await RH.supabase
            .from("recipes")
            .select(`
                id, title, description, category, difficulty, prep_time, cook_time, servings,
                image_url, status, is_featured, created_at, user_id,
                profiles!recipes_user_id_fkey ( id, username, full_name, avatar_url ),
                likes ( count ),
                comments ( count )
            `)
            .eq("user_id", targetId)
            .eq("status", "published")
            .order("created_at", { ascending: false });

        if (recErr) {
            if (likedGrid) {
                likedGrid.innerHTML = `<div class="empty-state" style="grid-column:1 / -1;"><h3>Could Not Load Recipes</h3><p>${RH.escapeHtml(recErr.message || "Please try again.")}</p></div>`;
            }
            return;
        }

        const list = cookRecipes || [];
        const totalLikes = list.reduce((sum, r) => sum + RH.extractCount(r.likes), 0);
        if (statMyRecipes) statMyRecipes.textContent = String(list.length);
        if (statMyLikes) statMyLikes.textContent = String(totalLikes);

        if (!likedGrid) return;
        if (!list.length) {
            likedGrid.innerHTML = `
                <div class="empty-state" style="grid-column:1 / -1;">
                    <div class="empty-icon">🍳</div>
                    <h3>No Published Recipes Yet</h3>
                    <p>${RH.escapeHtml(displayName)} hasn't shared any published dishes yet.</p>
                    <a href="./explore_recipes.html" class="btn btn-primary btn-sm">Explore Recipes</a>
                </div>`;
            return;
        }

        likedGrid.innerHTML = list.map((r) => RH.recipes.renderCard(r, { likedIds })).join("");
        RH.recipes.bindCardLikeButtons(likedGrid);
    }

    // Tabs (work in both standalone and Supabase modes)
    document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
            document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
            btn.classList.add("active");
            const panel = document.getElementById(btn.dataset.tab);
            if (panel) panel.classList.add("active");
        });
    });

    if (viewCookName && !viewUserId) {
        if (useSupabase) await RH.auth.init();
        renderLocalCookProfile(viewCookName);
        return;
    }

    if (!useSupabase) {
        if (viewUserId) {
            renderCookNotFound(viewUserId);
            return;
        }
        let localUser = null;
        try {
            const raw = localStorage.getItem("recipehub_user");
            localUser = raw ? JSON.parse(raw) : null;
        } catch (_e) {
            localUser = null;
        }

        if (!localUser || !localUser.loggedIn) {
            const guardContainer = document.getElementById("guardContainer");
            if (guardContainer) {
                guardContainer.innerHTML = `
                    <div class="card" style="max-width:540px;margin:32px auto;padding:40px 28px;text-align:center;">
                        <div style="font-size:44px;margin-bottom:14px;" aria-hidden="true">🔒</div>
                        <h2 style="font-size:22px;color:var(--dark-green);margin-bottom:10px;">Please log in to your account</h2>
                        <p style="font-size:14px;color:var(--text-soft);line-height:1.6;margin-bottom:24px;">
                            Log in to view your profile.
                        </p>
                        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
                            <a href="./login.html?next=profile.html" class="btn btn-primary">Log in</a>
                            <a href="./register.html?next=profile.html" class="btn btn-outline">Register</a>
                        </div>
                    </div>
                `;
            }
            return;
        }

        const renderLocalProfile = () => {
            const name = localUser.name || "Home Cook";
            const email = localUser.email || "";
            const username = localUser.username || (email ? email.split("@")[0] : "home_cook");
            const avatar =
                localUser.avatar && localUser.avatar !== "./images/default-avatar.jpg"
                    ? localUser.avatar
                    : "./images/profile.png";

            if (avatarPreviewWrap) {
                avatarPreviewWrap.innerHTML = `<img src="${avatar}" alt="${name}" class="profile-avatar-lg">`;
            }
            if (sidebarName) sidebarName.textContent = name;
            if (sidebarUsername) sidebarUsername.textContent = `@${username}${email ? ` · ${email}` : ""}`;
            if (sidebarJoined) sidebarJoined.textContent = localUser.joined || "RecipeHub Member";
            if (sidebarRole) {
                sidebarRole.className = "badge badge-green";
                sidebarRole.textContent = "Member";
            }

            if (fullNameInput) fullNameInput.value = name;
            if (usernameInput) usernameInput.value = username;
            if (emailInput) emailInput.value = email;
            if (cuisineInput) cuisineInput.value = localUser.cuisine || "";
            if (bioInput) bioInput.value = localUser.bio || "";

            try {
                const custom = JSON.parse(localStorage.getItem("recipehub_custom_recipes_v1") || "[]");
                const mine = Array.isArray(custom)
                    ? custom.filter((r) => !r.ownerEmail || r.ownerEmail.toLowerCase() === email.toLowerCase())
                    : [];
                if (statMyRecipes) statMyRecipes.textContent = String(mine.length);
            } catch (_e) {
                if (statMyRecipes) statMyRecipes.textContent = "0";
            }

            try {
                const likesMap = JSON.parse(localStorage.getItem("recipehub_detail_likes_v1") || "{}");
                const likedCount = Object.values(likesMap).filter(Boolean).length;
                if (statMyLikes) statMyLikes.textContent = String(likedCount);
            } catch (_e) {
                if (statMyLikes) statMyLikes.textContent = "0";
            }
        };

        renderLocalProfile();
        bindCoverUpload(localUser.email || localUser.username || "local", localUser.cover || "");

        if (likedGrid) {
            likedGrid.innerHTML = `
                <div class="empty-state" style="grid-column:1 / -1;">
                    <div class="empty-icon">♡</div>
                    <h3>Your Liked Dishes Appear Here</h3>
                    <p>Explore the community kitchen and tap the heart on recipes you want to save.</p>
                    <a href="./explore_recipes.html" class="btn btn-primary btn-sm">Explore Recipes</a>
                </div>`;
        }

        if (uploadAvatarBtn && avatarInput) {
            uploadAvatarBtn.addEventListener("click", () => avatarInput.click());
            avatarInput.addEventListener("change", () => {
                const file = avatarInput.files && avatarInput.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                    localUser.avatar = String(reader.result || "./images/profile.png");
                    try {
                        localStorage.setItem("recipehub_user", JSON.stringify(localUser));
                    } catch (_e) {
                        // Ignore quota errors
                    }
                    renderLocalProfile();
                    if (typeof renderLocalAuthNav === "function") renderLocalAuthNav();
                };
                reader.readAsDataURL(file);
            });
        }

        profileForm?.addEventListener("submit", (e) => {
            e.preventDefault();
            const fullName = fullNameInput.value.trim();
            const username = usernameInput.value.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
            if (fullName.length < 2) {
                profileAlert.className = "alert alert-error";
                profileAlert.textContent = "Full name must be at least 2 characters.";
                profileAlert.classList.remove("hidden");
                return;
            }
            localUser.name = fullName;
            localUser.username = username || localUser.username;
            localUser.cuisine = cuisineInput.value.trim();
            localUser.bio = bioInput.value.trim();
            try {
                localStorage.setItem("recipehub_user", JSON.stringify(localUser));
            } catch (_e) {
                // Ignore storage errors
            }
            renderLocalProfile();
            if (typeof renderLocalAuthNav === "function") renderLocalAuthNav();
            profileAlert.className = "alert alert-success";
            profileAlert.textContent = "Profile updated successfully!";
            profileAlert.classList.remove("hidden");
        });

        return;
    }

    if (viewUserId) {
        await RH.auth.init();
        if (!RH.auth.isLoggedIn() || RH.auth.user.id !== viewUserId) {
            await renderSupabaseCookProfile(viewUserId);
            return;
        }
    }

    const ok = await RH.auth.requireAuth();
    if (!ok) return;

    const user = RH.auth.user;
    let profile = (await RH.auth.refreshProfile()) || {};

    function renderSidebar() {
        const displayName = profile.full_name || profile.username || "Home Cook";
        let savedAvatar = "";
        try {
            const savedUser = JSON.parse(localStorage.getItem("recipehub_user") || "null");
            if (
                String(savedUser?.email || "").toLowerCase() ===
                String(user.email || "").toLowerCase()
            ) {
                savedAvatar = savedUser.avatar || "";
            }
        } catch (_error) {
            savedAvatar = "";
        }
        avatarPreviewWrap.innerHTML = RH.renderAvatarHtml(
            profile.avatar_url ? profile : { ...profile, avatar_url: savedAvatar },
            "profile-avatar-lg"
        );
        sidebarName.textContent = displayName;
        sidebarUsername.textContent = profile.username ? `@${profile.username}` : user.email;
        sidebarJoined.textContent = `Joined ${RH.formatDate(profile.created_at || user.created_at)}`;

        if (profile.role === "admin") {
            sidebarRole.className = "badge badge-orange";
            sidebarRole.innerHTML = `<svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg> Administrator`;
        } else {
            sidebarRole.className = "badge badge-green";
            sidebarRole.textContent = "Member";
        }

        if (fullNameInput) fullNameInput.value = profile.full_name || "";
        if (usernameInput) usernameInput.value = profile.username || "";
        if (emailInput) emailInput.value = user.email || "";
        if (cuisineInput) cuisineInput.value = profile.favorite_cuisine || "";
        if (bioInput) bioInput.value = profile.bio || "";
        renderCookMeta(profile.favorite_cuisine || "", profile.bio || "");
    }

    renderSidebar();
    bindCoverUpload(user.id, profile.cover_url || "");

    if (RH.auth.legacyUsernameConflict && profileAlert) {
        profileAlert.className = "alert alert-info";
        profileAlert.textContent =
            "Your previous username is already in use. Choose a different username to save it here.";
        profileAlert.classList.remove("hidden");
    }
    // Avatar Upload
    uploadAvatarBtn.addEventListener("click", () => avatarInput.click());
    avatarInput.addEventListener("change", async () => {
        const file = avatarInput.files[0];
        if (!file) return;
        RH.setButtonLoading(uploadAvatarBtn, true, "Uploading...");
        let avatarSaved = false;
        try {
            const oldAvatarPath = profile.avatar_path;
            const uploaded = await RH.storage.uploadAvatar(user.id, file);
            const { data, error } = await RH.supabase
                .from("profiles")
                .update({ avatar_url: uploaded.url, avatar_path: uploaded.path })
                .eq("id", user.id)
                .select()
                .single();
            if (error) throw error;
            profile = data;
            RH.auth.profile = data;
            renderSidebar();
            RH.renderNavbarAuth();
            avatarSaved = true;
            if (oldAvatarPath) {
                const { error: removeError } = await RH.storage.removeFile(
                    (cfg.STORAGE_BUCKETS && cfg.STORAGE_BUCKETS.AVATARS) || "avatars",
                    oldAvatarPath
                );
                if (removeError) {
                    RH.showToast("Profile photo updated, but the old image could not be removed.", "error");
                    return;
                }
            }
            RH.showToast("Profile photo updated!", "success");
        } catch (err) {
            const message = avatarSaved
                ? "Profile photo updated, but the old image could not be removed."
                : err.message || "Could not upload avatar.";
            RH.showToast(message, "error");
        } finally {
            avatarInput.value = "";
            RH.setButtonLoading(uploadAvatarBtn, false);
        }
    });

    // Update Profile Details (role is protected server-side by trigger!)
    profileForm?.addEventListener("submit", async (e) => {
        e.preventDefault();
        profileAlert.classList.add("hidden");

        const fullName = fullNameInput.value.trim();
        const username = usernameInput.value.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");

        if (fullName.length < 2) {
            profileAlert.className = "alert alert-error";
            profileAlert.textContent = "Full name must be at least 2 characters.";
            profileAlert.classList.remove("hidden");
            return;
        }
        if (username.length < 3) {
            profileAlert.className = "alert alert-error";
            profileAlert.textContent = "Username must be at least 3 characters (letters, numbers, underscore).";
            profileAlert.classList.remove("hidden");
            return;
        }

        RH.setButtonLoading(saveProfileBtn, true, "Saving...");
        try {
            const { data, error } = await RH.supabase
                .from("profiles")
                .update({
                    full_name: fullName,
                    username,
                    favorite_cuisine: cuisineInput.value.trim(),
                    bio: bioInput.value.trim(),
                })
                .eq("id", user.id)
                .select()
                .single();

            if (error) {
                if (error.code === "23505") {
                    throw new Error("That username is already taken. Please pick another one.");
                }
                throw error;
            }
            profile = data;
            RH.auth.profile = data;
            renderSidebar();
            RH.renderNavbarAuth();
            RH.showToast("Profile saved successfully!", "success");
        } catch (err) {
            profileAlert.className = "alert alert-error";
            profileAlert.textContent = err.message || "Could not update profile.";
            profileAlert.classList.remove("hidden");
        } finally {
            RH.setButtonLoading(saveProfileBtn, false);
        }
    });

    // Update notification badge counts on the profile action buttons
    try {
        const notifBadge = document.getElementById("profileNotifBadge");
        const msgBadge = document.getElementById("profileMsgBadge");
        const notifsSeenKey = `recipehub_notifs_last_seen_${user.id}`;
        const chatSeenKey = `recipehub_chat_last_seen_${user.id}`;
        const seenLikesKey = `recipehub_seen_like_ids_${user.id}`;

        const readStr = (k) => {
            try { return localStorage.getItem(k) || ""; } catch (_e) { return ""; }
        };
        const readArr = (k) => {
            try {
                const parsed = JSON.parse(localStorage.getItem(k) || "[]");
                return Array.isArray(parsed) ? parsed : [];
            } catch (_e) { return []; }
        };

        const notifsSeen = readStr(notifsSeenKey);
        const chatSeen = readStr(chatSeenKey);
        const seenLikes = new Set(readArr(seenLikesKey));
        const msgCutoff = chatSeen && (!notifsSeen || new Date(chatSeen) > new Date(notifsSeen))
            ? chatSeen
            : notifsSeen;

        let unreadMsgs = 0;
        let unreadComments = 0;
        let unreadLikes = 0;

        const { data: incomingMsgs, error: msgErr } = await RH.supabase
            .from("messages")
            .select("id, created_at")
            .eq("receiver_id", user.id)
            .order("created_at", { ascending: false })
            .limit(50);

        if (!msgErr && Array.isArray(incomingMsgs)) {
            unreadMsgs = incomingMsgs.filter((m) => !msgCutoff || new Date(m.created_at) > new Date(msgCutoff)).length;
        }

        const { data: myRecipes } = await RH.supabase
            .from("recipes")
            .select("id")
            .eq("user_id", user.id);
        const myRecipeIds = (myRecipes || []).map((r) => r.id);

        if (myRecipeIds.length) {
            const { data: commentRows, error: cErr } = await RH.supabase
                .from("comments")
                .select("id, created_at, user_id")
                .in("recipe_id", myRecipeIds)
                .neq("user_id", user.id)
                .order("created_at", { ascending: false })
                .limit(50);

            if (!cErr && Array.isArray(commentRows)) {
                unreadComments = commentRows.filter(
                    (c) => !notifsSeen || new Date(c.created_at) > new Date(notifsSeen)
                ).length;
            }

            const { data: likeRows, error: lErr } = await RH.supabase
                .from("likes")
                .select("id, user_id")
                .in("recipe_id", myRecipeIds)
                .neq("user_id", user.id)
                .limit(50);

            if (!lErr && Array.isArray(likeRows)) {
                unreadLikes = likeRows.filter((l) => !seenLikes.has(l.id)).length;
            }
        }

        const unreadTotal = unreadMsgs + unreadComments + unreadLikes;
        if (msgBadge) {
            msgBadge.textContent = String(unreadMsgs);
            msgBadge.classList.toggle("hidden", unreadMsgs === 0);
        }
        if (notifBadge) {
            notifBadge.textContent = String(unreadTotal);
            notifBadge.classList.toggle("hidden", unreadTotal === 0);
        }
        window.RecipeHubNotifs?.refresh?.();
    } catch (err) {
        console.warn("Could not load notification counts:", err);
    }

    // Load counts & liked recipes
    try {
        const { count: myRecipeCount } = await RH.supabase
            .from("recipes")
            .select("*", { count: "exact", head: true })
            .eq("user_id", user.id);
        statMyRecipes.textContent = String(myRecipeCount ?? 0);

        const { data: likedRows, error: likeErr } = await RH.supabase
            .from("likes")
            .select(`
                recipe_id,
                recipes (
                    id, title, description, category, difficulty, prep_time, cook_time,
                    image_url, status, is_featured, created_at,
                    profiles!recipes_user_id_fkey ( id, username, full_name, avatar_url ),
                    likes ( count ),
                    comments ( count )
                )
            `)
            .eq("user_id", user.id);

        if (!likeErr && likedRows) {
            const validRecipes = likedRows.map((row) => row.recipes).filter(Boolean);
            statMyLikes.textContent = String(validRecipes.length);
            const likedIds = new Set(validRecipes.map((r) => r.id));

            if (validRecipes.length === 0) {
                likedGrid.innerHTML = `
                    <div class="empty-state" style="grid-column:1 / -1;">
                        <div class="empty-icon"><svg class="ui-icon ui-icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg></div>
                        <h3>No Liked Recipes Yet</h3>
                        <p>Explore the community kitchen and tap the heart on dishes you want to save.</p>
                        <a href="./explore_recipes.html" class="btn btn-primary btn-sm">Explore Recipes</a>
                    </div>`;
            } else {
                likedGrid.innerHTML = validRecipes
                    .map((r) => RH.recipes.renderCard(r, { likedIds }))
                    .join("");
                RH.recipes.bindCardLikeButtons(likedGrid);
            }
        }
    } catch (err) {
        console.warn("Could not load profile stats:", err);
    }
});
