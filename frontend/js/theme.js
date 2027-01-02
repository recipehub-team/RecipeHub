const THEME_STORAGE_KEY = "recipehub_theme";
const themeToggle = document.getElementById("themeToggle");
const themeToggleLabel = document.getElementById("themeToggleLabel");

function getSavedTheme() {
    try {
        return localStorage.getItem(THEME_STORAGE_KEY) === "dark";
    } catch {
        return false;
    }
}

function saveTheme(isDarkMode) {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, isDarkMode ? "dark" : "light");
    } catch {
        // Ignore storage errors (e.g., private mode restrictions)
    }
}

function applyTheme(isDarkMode) {
    document.body.classList.toggle("dark-mode", isDarkMode);
    if (themeToggle) {
        themeToggle.setAttribute("aria-pressed", String(isDarkMode));
        themeToggle.setAttribute("aria-label", isDarkMode ? "Enable light mode" : "Enable dark mode");
    }
    if (themeToggleLabel) {
        themeToggleLabel.textContent = isDarkMode ? "Light mode" : "Dark mode";
    }
}

// Apply saved theme immediately on page load
applyTheme(getSavedTheme());

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const isDarkMode = !document.body.classList.contains("dark-mode");
        applyTheme(isDarkMode);
        saveTheme(isDarkMode);
    });
}

// Sync theme across other open tabs/pages
window.addEventListener("storage", (event) => {
    if (event.key === THEME_STORAGE_KEY) {
        applyTheme(event.newValue === "dark");
    }
    if (event.key === "recipehub_user") {
        renderLocalAuthNav();
    }
});

// Show logged-in account avatar logo and dropdown in the navbar when using standalone mode
function renderLocalAuthNav() {

    const navAuthSlot = document.getElementById("navAuthSlot");
    const mobileAuthSlot = document.getElementById("mobileAuthSlot");
    if (!navAuthSlot && !mobileAuthSlot) return;

    let currentUser = null;
    try {
        const raw = localStorage.getItem("recipehub_user");
        currentUser = raw ? JSON.parse(raw) : null;
    } catch {
        currentUser = null;
    }

    const isAdmin = Boolean(currentUser?.loggedIn && currentUser.role === "admin");
    const navLinks = document.getElementById("navLinks");
    const existingAdminLink = navLinks?.querySelector("[data-admin-dashboard-link]");
    if (navLinks && isAdmin) {
        const adminLink = existingAdminLink || document.createElement("a");
        adminLink.href = "./admin.html";
        adminLink.dataset.adminDashboardLink = "";
        adminLink.textContent = "Admin Dashboard";
        if (window.location.pathname.endsWith("/admin.html")) {
            adminLink.classList.add("active");
            adminLink.setAttribute("aria-current", "page");
        } else {
            adminLink.classList.remove("active");
            adminLink.removeAttribute("aria-current");
        }
        if (!existingAdminLink) {
            const mobileAuthSlot = document.getElementById("mobileAuthSlot");
            navLinks.insertBefore(adminLink, mobileAuthSlot || null);
        }
    } else if (existingAdminLink) {
        existingAdminLink.remove();
    }

    if (!currentUser || !currentUser.loggedIn) return;

    const escape = (value) =>
        String(value || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");

    const displayName = escape(currentUser.name || currentUser.email || "Member");
    const displayEmail = escape(currentUser.email || "");
    const avatarSrc = escape(
        currentUser.avatar && currentUser.avatar !== "./images/default-avatar.jpg"
            ? currentUser.avatar
            : "./images/profile.png"
    );

    const desktopHtml = `
        <div class="user-menu" data-local-user-menu>
            <button type="button" class="user-menu-trigger" data-local-menu-trigger aria-haspopup="menu" aria-expanded="false" aria-label="Account menu for ${displayName}" title="${displayName}">
                <img src="${avatarSrc}" alt="${displayName}" class="nav-avatar">
            </button>
            <span class="nav-notif-badge hidden" data-nav-notif-badge aria-label="Unread notifications">0</span>
            <div class="user-menu-dropdown" role="menu">
                <div class="user-menu-header">
                    <strong>${displayName}</strong>
                    ${displayEmail ? `<small>${displayEmail}</small>` : ""}
                </div>
                <a href="./profile.html" role="menuitem">My Profile</a>
                <a href="./notifications.html" class="menu-item-with-badge" role="menuitem">
                    <span>Notifications</span>
                    <span class="notif-badge hidden" data-menu-notif-badge>0</span>
                </a>
                <a href="./chat.html" class="menu-item-with-badge" role="menuitem">
                    <span>Messages</span>
                    <span class="notif-badge hidden" data-menu-msg-badge>0</span>
                </a>
                <a href="./edit-profile.html" role="menuitem">Edit Profile</a>
                <a href="./password.html" role="menuitem">Password</a>
                <a href="./my_recipe.html" role="menuitem">My Recipes</a>
                <a href="./create-recipe.html" role="menuitem">Share Recipe</a>
                ${isAdmin ? '<a href="./admin.html" role="menuitem">Admin Dashboard</a>' : ""}
                <button type="button" class="menu-logout-btn" data-local-logout role="menuitem">Log out</button>
            </div>
        </div>
    `;

    const mobileHtml = `
        <div style="display:flex;flex-direction:column;gap:8px;width:100%;padding:6px 4px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
                <a href="./profile.html" style="display:flex;align-items:center;gap:10px;padding:0;">
                    <img src="${avatarSrc}" alt="${displayName}" class="nav-avatar">
                    <span style="font-weight:700;">${displayName}</span>
                </a>
                <button type="button" class="btn btn-outline btn-sm" data-local-logout>Log out</button>
            </div>
            <a href="./edit-profile.html" class="btn btn-outline btn-sm" style="width:100%;">Edit Profile</a>
            <a href="./password.html" class="btn btn-outline btn-sm" style="width:100%;">Password</a>
            ${isAdmin ? '<a href="./admin.html" class="btn btn-outline btn-sm" style="width:100%;">Admin Dashboard</a>' : ""}
        </div>
    `;

    if (navAuthSlot) navAuthSlot.innerHTML = desktopHtml;
    if (mobileAuthSlot) mobileAuthSlot.innerHTML = mobileHtml;
}

document.addEventListener("click", (event) => {
    const logoutBtn = event.target.closest("[data-local-logout]");
    if (logoutBtn) {
        try {
            localStorage.removeItem("recipehub_user");
        } catch {
            // Ignore storage errors
        }
        window.location.reload();
        return;
    }

    const trigger = event.target.closest("[data-local-menu-trigger]");
    if (trigger) {
        event.stopPropagation();
        const menu = trigger.closest("[data-local-user-menu]");
        if (!menu) return;
        const willOpen = !menu.classList.contains("open");
        document.querySelectorAll("[data-local-user-menu].open").forEach((m) => {
            m.classList.remove("open");
            const btn = m.querySelector("[data-local-menu-trigger]");
            if (btn) btn.setAttribute("aria-expanded", "false");
        });
        menu.classList.toggle("open", willOpen);
        trigger.setAttribute("aria-expanded", String(willOpen));
        return;
    }

    if (!event.target.closest("[data-local-user-menu]")) {
        document.querySelectorAll("[data-local-user-menu].open").forEach((m) => {
            m.classList.remove("open");
            const btn = m.querySelector("[data-local-menu-trigger]");
            if (btn) btn.setAttribute("aria-expanded", "false");
        });
    }
});

window.hashRecipeHubPassword = async function hashRecipeHubPassword(password) {
    if (!window.crypto || !window.crypto.subtle || typeof window.crypto.subtle.digest !== "function") {
        return null;
    }
    const data = new TextEncoder().encode(String(password));
    const digest = await window.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
};

renderLocalAuthNav();

// Shared notification badge updater for the navbar avatar (chats, comments, likes)
(function initNavNotifications() {
    function setBadge(selector, count) {
        const label = count > 99 ? "99+" : String(count);
        document.querySelectorAll(selector).forEach((el) => {
            el.textContent = label;
            el.classList.toggle("hidden", count <= 0);
        });
    }

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch {
            return fallback;
        }
    }

    async function refresh() {
        if (!window.sb) return;
        try {
            const { data: sessionData } = await window.sb.auth.getSession();
            const user = sessionData?.session?.user;
            if (!user) return;

            const notifsSeen = localStorage.getItem(`recipehub_notifs_last_seen_${user.id}`) || "";
            const chatSeen = localStorage.getItem(`recipehub_chat_last_seen_${user.id}`) || "";
            const seenLikeIds = new Set(readJson(`recipehub_seen_like_ids_${user.id}`, []));

            let unreadMsgs = 0;
            let unreadComments = 0;
            let unreadLikes = 0;

            const { data: msgRows, error: msgErr } = await window.sb
                .from("messages")
                .select("id, created_at")
                .eq("receiver_id", user.id)
                .order("created_at", { ascending: false })
                .limit(50);

            if (!msgErr && Array.isArray(msgRows)) {
                const msgCutoff = chatSeen && (!notifsSeen || new Date(chatSeen) > new Date(notifsSeen))
                    ? chatSeen
                    : notifsSeen;
                unreadMsgs = msgRows.filter((m) => !msgCutoff || new Date(m.created_at) > new Date(msgCutoff)).length;
            }

            const { data: myRecipes } = await window.sb
                .from("recipes")
                .select("id")
                .eq("user_id", user.id);

            const recipeIds = (myRecipes || []).map((r) => r.id);
            if (recipeIds.length) {
                const { data: commentRows, error: cErr } = await window.sb
                    .from("comments")
                    .select("id, created_at, user_id")
                    .in("recipe_id", recipeIds)
                    .neq("user_id", user.id)
                    .order("created_at", { ascending: false })
                    .limit(50);

                if (!cErr && Array.isArray(commentRows)) {
                    unreadComments = commentRows.filter(
                        (c) => !notifsSeen || new Date(c.created_at) > new Date(notifsSeen)
                    ).length;
                }

                const { data: likeRows, error: lErr } = await window.sb
                    .from("likes")
                    .select("id, user_id")
                    .in("recipe_id", recipeIds)
                    .neq("user_id", user.id)
                    .limit(50);

                if (!lErr && Array.isArray(likeRows)) {
                    unreadLikes = likeRows.filter((l) => !seenLikeIds.has(l.id)).length;
                }
            }

            const total = unreadMsgs + unreadComments + unreadLikes;
            setBadge("[data-nav-notif-badge]", total);
            setBadge("[data-menu-notif-badge]", total);
            setBadge("[data-menu-msg-badge]", unreadMsgs);
        } catch {
            // Silently ignore if tables or session are unavailable
        }
    }

    window.RecipeHubNotifs = { refresh };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => setTimeout(refresh, 350));
    } else {
        setTimeout(refresh, 350);
    }
})();
