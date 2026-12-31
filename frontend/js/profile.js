/* ============================================================
   RecipeHub - User Profile Page Logic (profile.js)
   Edit profile, upload avatar, view liked recipes, change password
   ============================================================ */

document.addEventListener("DOMContentLoaded", async () => {
    const profileForm = document.getElementById("profileUpdateForm");
    if (!profileForm) return;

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
    const statMyRecipes = document.getElementById("profileStatRecipes");
    const statMyLikes = document.getElementById("profileStatLikes");

    const fullNameInput = document.getElementById("profileFullName");
    const usernameInput = document.getElementById("profileUsername");
    const emailInput = document.getElementById("profileEmail");
    const cuisineInput = document.getElementById("profileCuisine");
    const bioInput = document.getElementById("profileBio");
    const profileAlert = document.getElementById("profileAlert");
    const saveProfileBtn = document.getElementById("saveProfileBtn");

    const passwordForm = document.getElementById("passwordChangeForm");
    const passwordAlert = document.getElementById("passwordAlert");
    const savePasswordBtn = document.getElementById("savePasswordBtn");
    const likedGrid = document.getElementById("likedRecipesGrid");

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

    if (!useSupabase) {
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
                            Log in to view and edit your profile.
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

        profileForm.addEventListener("submit", (e) => {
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

        if (passwordForm) {
            passwordForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                const p1 = document.getElementById("newPassword").value;
                const p2 = document.getElementById("confirmNewPassword").value;
                if (p1.length < 6) {
                    passwordAlert.className = "alert alert-error";
                    passwordAlert.textContent = "New password must be at least 6 characters.";
                    passwordAlert.classList.remove("hidden");
                    return;
                }
                if (p1 !== p2) {
                    passwordAlert.className = "alert alert-error";
                    passwordAlert.textContent = "Passwords do not match.";
                    passwordAlert.classList.remove("hidden");
                    return;
                }

                const email = (localUser.email || "").trim();
                if (!email) {
                    passwordAlert.className = "alert alert-error";
                    passwordAlert.textContent = "No email address found for this account.";
                    passwordAlert.classList.remove("hidden");
                    return;
                }

                let passwordHash = null;
                try {
                    passwordHash =
                        typeof window.hashRecipeHubPassword === "function"
                            ? await window.hashRecipeHubPassword(p1)
                            : null;
                } catch (_e) {
                    passwordHash = null;
                }

                if (!passwordHash) {
                    passwordAlert.className = "alert alert-error";
                    passwordAlert.textContent =
                        "Could not securely save the password in this browser context. Please open the site via localhost or HTTPS.";
                    passwordAlert.classList.remove("hidden");
                    return;
                }

                try {
                    const users = JSON.parse(localStorage.getItem("recipehub_registered_users") || "[]");
                    const list = Array.isArray(users) ? users : [];
                    const existingIndex = list.findIndex(
                        (u) => u && typeof u.email === "string" && u.email.toLowerCase() === email.toLowerCase()
                    );
                    if (existingIndex >= 0) {
                        list[existingIndex] = { ...list[existingIndex], passwordHash };
                    } else {
                        list.push({ name: localUser.name || email.split("@")[0], email, passwordHash });
                    }
                    localStorage.setItem("recipehub_registered_users", JSON.stringify(list));
                } catch (_e) {
                    passwordAlert.className = "alert alert-error";
                    passwordAlert.textContent = "Could not save your new password. Please check browser storage settings.";
                    passwordAlert.classList.remove("hidden");
                    return;
                }

                passwordForm.reset();
                passwordAlert.className = "alert alert-success";
                passwordAlert.textContent = "Password updated and saved! Use your new password next time you log in.";
                passwordAlert.classList.remove("hidden");
            });
        }
        return;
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

        fullNameInput.value = profile.full_name || "";
        usernameInput.value = profile.username || "";
        emailInput.value = user.email || "";
        cuisineInput.value = profile.favorite_cuisine || "";
        bioInput.value = profile.bio || "";
    }

    renderSidebar();
    bindCoverUpload(user.id, profile.cover_url || "");

    if (RH.auth.legacyUsernameConflict) {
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
    profileForm.addEventListener("submit", async (e) => {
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

    // Change Password
    passwordForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        passwordAlert.classList.add("hidden");
        const p1 = document.getElementById("newPassword").value;
        const p2 = document.getElementById("confirmNewPassword").value;

        if (p1.length < 6) {
            passwordAlert.className = "alert alert-error";
            passwordAlert.textContent = "New password must be at least 6 characters.";
            passwordAlert.classList.remove("hidden");
            return;
        }
        if (p1 !== p2) {
            passwordAlert.className = "alert alert-error";
            passwordAlert.textContent = "Passwords do not match.";
            passwordAlert.classList.remove("hidden");
            return;
        }

        RH.setButtonLoading(savePasswordBtn, true, "Updating...");
        try {
            const { error } = await RH.supabase.auth.updateUser({ password: p1 });
            if (error) throw error;
            passwordForm.reset();
            passwordAlert.className = "alert alert-success";
            passwordAlert.textContent = "Password updated successfully!";
            passwordAlert.classList.remove("hidden");
            RH.showToast("Password changed!", "success");
        } catch (err) {
            passwordAlert.className = "alert alert-error";
            passwordAlert.textContent = err.message || "Could not change password.";
            passwordAlert.classList.remove("hidden");
        } finally {
            RH.setButtonLoading(savePasswordBtn, false);
        }
    });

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
