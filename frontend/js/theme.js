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
            <div class="user-menu-dropdown" role="menu">
                <div class="user-menu-header">
                    <strong>${displayName}</strong>
                    ${displayEmail ? `<small>${displayEmail}</small>` : ""}
                </div>
                <a href="./profile.html" role="menuitem">My Profile</a>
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
