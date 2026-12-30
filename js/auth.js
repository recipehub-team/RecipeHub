// Keeps the navbar (which reads "recipehub_user") in step with the real Supabase session.
(() => {
    const KEY = "recipehub_user";

    function saveUser(user, profile) {
        const name = user.user_metadata?.full_name || user.email?.split("@")[0] || "Member";
        let previousUser = null;
        try {
            previousUser = JSON.parse(localStorage.getItem(KEY) || "null");
        } catch (_error) {
            previousUser = null;
        }
        const avatar =
            profile?.avatar_url ||
            (previousUser?.id === user.id ? previousUser.avatar : "") ||
            "./images/profile.png";
        localStorage.setItem(KEY, JSON.stringify({
            id: user.id, email: user.email, name,
            avatar, loggedIn: true,
        }));
        window.renderLocalAuthNav?.();
    }

    async function syncSession() {
        if (!window.sb) return;
        const { data } = await window.sb.auth.getSession();
        const hadUser = Boolean(localStorage.getItem(KEY));
        if (data.session) {
            saveUser(data.session.user);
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
