// Shared helpers used by every page, available as window.RecipeHub
(() => {
    const RH = (window.RecipeHub = {
        PLACEHOLDER_RECIPE_IMAGE: "./images/dish-amok.jpg",
        get supabase() { return window.sb; },
        isConfigured: () => Boolean(window.sb),
    });

    RH.auth = {
        user: null,
        profile: null,
        async init() {
            if (!window.sb) return;
            const { data } = await window.sb.auth.getSession();
            this.user = data.session?.user || null;
            if (this.user) {
                await this.refreshProfile();
                try {
                    await this.restoreLegacyProfile();
                    window.appAuth?.saveUser(this.user, this.profile);
                } catch (error) {
                    console.error("Could not restore the saved profile:", error);
                    RH.showToast("Could not restore your previous profile details.", "error");
                    window.appAuth?.saveUser(this.user);
                }
            }
        },
        async completeAuth(user) {
            this.user = user;
            try {
                await this.refreshProfile();
            } catch (_error) {
                this.profile = null;
            }
            if (this.profile) {
                await this.restoreLegacyProfile().catch(() => {});
            } else {
                window.appAuth?.saveUser(user);
            }
            return this.profile;
        },
        async refreshProfile() {
            const { data, error } = await window.sb
                .from("profiles")
                .select("*")
                .eq("id", this.user.id)
                .maybeSingle();
            if (error) throw error;
            return (this.profile = data);
        },
        async restoreLegacyProfile() {
            this.legacyUsernameConflict = false;
            if (!this.user || !this.profile) return this.profile;

            let savedUser;
            try {
                savedUser = JSON.parse(localStorage.getItem("recipehub_user") || "null");
            } catch (_error) {
                return this.profile;
            }

            if (
                !savedUser ||
                !savedUser.email ||
                String(savedUser.email).toLowerCase() !== String(this.user.email || "").toLowerCase()
            ) {
                return this.profile;
            }

            const updates = {};
            if (!this.profile.full_name && savedUser.name) {
                updates.full_name = String(savedUser.name).trim();
            }
            if (!this.profile.username && savedUser.username) {
                const username = String(savedUser.username)
                    .trim()
                    .toLowerCase()
                    .replace(/[^a-z0-9_]/g, "");
                if (username.length >= 3) {
                    const { data: existingUser, error: usernameError } = await window.sb
                        .from("profiles")
                        .select("id")
                        .eq("username", username)
                        .neq("id", this.user.id)
                        .maybeSingle();
                    if (usernameError) throw usernameError;
                    if (existingUser) {
                        this.legacyUsernameConflict = true;
                    } else {
                        updates.username = username;
                    }
                }
            }
            if (!this.profile.bio && savedUser.bio) {
                updates.bio = String(savedUser.bio).trim();
            }
            if (!this.profile.favorite_cuisine && savedUser.cuisine) {
                updates.favorite_cuisine = String(savedUser.cuisine).trim();
            }

            const savedAvatar = String(savedUser.avatar || "").trim();
            if (
                !this.profile.avatar_url &&
                savedAvatar &&
                savedAvatar !== "./images/profile.png" &&
                !savedAvatar.startsWith("data:") &&
                (/^https?:\/\//i.test(savedAvatar) || savedAvatar.startsWith("./") || savedAvatar.startsWith("/"))
            ) {
                updates.avatar_url = savedAvatar;
            }

            if (Object.keys(updates).length === 0) return this.profile;

            const { data, error } = await window.sb
                .from("profiles")
                .update(updates)
                .eq("id", this.user.id)
                .select()
                .single();
            if (error) throw error;
            return (this.profile = data);
        },
        isLoggedIn() { return Boolean(this.user); },
        isAdmin() { return this.profile?.role === "admin"; },
        async requireAuth() {
            await this.init();
            if (this.user) return true;
            const page = location.pathname.split("/").pop();
            location.href = `./login.html?next=${page}`;
            return false;
        },
    };

    async function upload(bucket, userId, file) {
        const ext = file.name.split(".").pop();
        const path = `${userId}/${Date.now()}.${ext}`;
        const { error } = await window.sb.storage.from(bucket).upload(path, file);
        if (error) throw error;
        return { path, url: window.sb.storage.from(bucket).getPublicUrl(path).data.publicUrl };
    }
    RH.storage = {
        uploadRecipeImage: (id, file) => upload("recipe-images", id, file),
        uploadAvatar: (id, file) => upload("avatars", id, file),
        removeFile: (bucket, path) => window.sb.storage.from(bucket).remove([path]),
    };

    RH.escapeHtml = (v) => String(v ?? "").replace(/[&<>"']/g, (c) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    RH.safeUrl = (v, fallback = "") => (/^(https?:\/\/|\.\/images\/)/i.test(v || "") ? v : fallback);
    RH.extractCount = (v) => (Array.isArray(v) ? v[0]?.count : v?.count) || 0;
    RH.formatDate = (v) => new Date(v).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
    RH.formatDuration = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m || 0} min`);
    RH.formatTimeAgo = (v) => {
        const min = Math.floor((Date.now() - new Date(v)) / 60000);
        if (min < 1) return "just now";
        if (min < 60) return `${min} min ago`;
        if (min < 1440) return `${Math.floor(min / 60)} h ago`;
        return RH.formatDate(v);
    };
    RH.difficultyBadgeClass = (d) => `badge-${String(d || "easy").toLowerCase()}`;
    RH.statusBadgeClass = (s) => `badge-${s}`;
    RH.renderAvatarHtml = (p, cls) => {
        const avatarUrl = String(p?.avatar_url || "");
        const safeAvatar =
            RH.safeUrl(avatarUrl) ||
            (/^data:image\/(?:png|jpe?g|gif|webp);base64,/i.test(avatarUrl) ? avatarUrl : "");
        return `<img class="${cls}" src="${RH.escapeHtml(safeAvatar || "./images/profile.png")}" alt="">`;
    };
    RH.renderSkeletonCards = (n) => '<div class="skeleton-card"><div class="skeleton-box" style="height:200px"></div></div>'.repeat(n);
    RH.renderSetupNotice = (slot) => { if (slot) slot.textContent = "Database is not connected."; };
    RH.renderNavbarAuth = () => {
        if (RH.auth.user) window.appAuth?.saveUser(RH.auth.user, RH.auth.profile);
    };
    RH.confirmModal = async ({ message }) => window.confirm(message);
    RH.setButtonLoading = (btn, on, text) => {
        if (on) btn.dataset.label = btn.textContent;
        btn.disabled = on;
        btn.textContent = on ? text : btn.dataset.label;
    };
    RH.showToast = (message, type = "info") => {
        let box = document.querySelector(".toast-container");
        if (!box) {
            box = document.body.appendChild(document.createElement("div"));
            box.className = "toast-container";
        }
        const toast = box.appendChild(document.createElement("div"));
        toast.className = `toast ${type}`;
        toast.textContent = message;
        setTimeout(() => toast.remove(), 3500);
    };
})();
