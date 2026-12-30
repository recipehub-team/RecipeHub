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
            if (this.user) await this.refreshProfile();
        },
        async refreshProfile() {
            const { data } = await window.sb.from("profiles").select("*").eq("id", this.user.id).maybeSingle();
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
    RH.renderAvatarHtml = (p, cls) =>
        `<img class="${cls}" src="${RH.escapeHtml(RH.safeUrl(p?.avatar_url) || "./images/profile.png")}" alt="">`;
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
