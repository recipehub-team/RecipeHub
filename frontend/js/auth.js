// Keeps the navbar (which reads "recipehub_user") in step with the real Supabase session.
(() => {
    const KEY = "recipehub_user";

    function readStoredUser() {
        try {
            return JSON.parse(localStorage.getItem(KEY) || "null");
        } catch (_error) {
            return null;
        }
    }

    function saveUser(user, profile) {
        const email = String(user.email || "");
        const storedUser = readStoredUser();
        const sameAccount =
            storedUser &&
            String(storedUser.email || "").toLowerCase() === email.toLowerCase();
        const previous = sameAccount ? storedUser : {};
        const name =
            profile?.full_name ||
            profile?.username ||
            user.user_metadata?.full_name ||
            previous.name ||
            email.split("@")[0] ||
            "Home Cook";

        localStorage.setItem(KEY, JSON.stringify({
            ...previous,
            id: user.id,
            email,
            name,
            username: profile
                ? profile.username || (window.RecipeHub?.auth.legacyUsernameConflict ? previous.username : "")
                : previous.username || "",
            role: profile ? (profile.role || previous.role || "") : (previous.role || ""),
            bio: profile ? profile.bio || "" : previous.bio || "",
            cuisine: profile
                ? profile.favorite_cuisine || ""
                : previous.cuisine || "",
            avatar: profile?.avatar_url || previous.avatar || "./images/profile.png",
            loggedIn: true,
        }));
        window.renderLocalAuthNav?.();
    }

    async function syncSession() {
        if (!window.sb) return;
        const { data } = await window.sb.auth.getSession();
        const hadUser = Boolean(localStorage.getItem(KEY));
        if (data.session) {
            try {
                await window.RecipeHub.auth.refreshProfile();
                window.appAuth.saveUser(data.session.user, window.RecipeHub.auth.profile);
            } catch (_error) {
                window.appAuth.saveUser(data.session.user);
            }
            if (!hadUser) window.location.reload();
        } else if (hadUser) {
            localStorage.removeItem(KEY);
            window.location.reload();
        }
    }

    // Runs before the old logout handler in theme.js
    document.addEventListener("click", async (event) => {
        if (!event.target.closest("[data-local-logout]")) return;
        event.stopPropagation();
        if (window.sb) await window.sb.auth.signOut({ scope: "local" });
        localStorage.removeItem(KEY);
        window.location.href = "./index.html";
    }, true);

    window.appAuth = { saveUser };
    syncSession();
})();
