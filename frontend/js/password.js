const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
    const setMenuOpen = (isOpen) => {
        navLinks.classList.toggle("show", isOpen);
        menuToggle.classList.toggle("is-open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    };

    menuToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        setMenuOpen(!navLinks.classList.contains("show"));
    });
    navLinks.addEventListener("click", (event) => {
        if (event.target.closest("a")) setMenuOpen(false);
    });
    document.addEventListener("click", (event) => {
        if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) setMenuOpen(false);
    });
}

document.addEventListener("DOMContentLoaded", async () => {
    const RH = window.RecipeHub;
    const form = document.getElementById("passwordForm");
    const alertBox = document.getElementById("passwordAlert");
    const saveButton = document.getElementById("savePasswordBtn");
    const passwordInput = document.getElementById("newPassword");
    const confirmInput = document.getElementById("confirmNewPassword");

    const showMessage = (text, type) => {
        alertBox.className = `alert alert-${type}`;
        alertBox.textContent = text;
        alertBox.classList.remove("hidden");
    };
    const getNewPassword = () => {
        const password = passwordInput.value;
        if (password.length < 6) throw new Error("New password must be at least 6 characters.");
        if (password !== confirmInput.value) throw new Error("Passwords do not match.");
        return password;
    };

    if (RH.isConfigured()) {
        if (!(await RH.auth.requireAuth())) return;
        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            alertBox.classList.add("hidden");
            let password;
            try {
                password = getNewPassword();
            } catch (error) {
                showMessage(error.message, "error");
                return;
            }

            RH.setButtonLoading(saveButton, true, "Updating...");
            try {
                const { error } = await RH.supabase.auth.updateUser({ password });
                if (error) throw error;
                form.reset();
                showMessage("Password updated successfully.", "success");
                RH.showToast("Password changed!", "success");
            } catch (error) {
                showMessage(error.message || "Could not update your password.", "error");
            } finally {
                RH.setButtonLoading(saveButton, false);
            }
        });
        return;
    }

    let localUser;
    try {
        localUser = JSON.parse(localStorage.getItem("recipehub_user") || "null");
    } catch (_error) {
        localUser = null;
    }
    if (!localUser?.loggedIn) {
        window.location.href = `./login.html?next=${encodeURIComponent("password.html")}`;
        return;
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        alertBox.classList.add("hidden");
        let password;
        try {
            password = getNewPassword();
        } catch (error) {
            showMessage(error.message, "error");
            return;
        }

        RH.setButtonLoading(saveButton, true, "Updating...");
        try {
            const passwordHash = await window.hashRecipeHubPassword(password);
            if (!passwordHash) {
                throw new Error("Could not securely save the password in this browser context.");
            }

            const users = JSON.parse(localStorage.getItem("recipehub_registered_users") || "[]");
            const list = Array.isArray(users) ? users : [];
            const email = String(localUser.email || "").toLowerCase();
            const index = list.findIndex(
                (savedUser) => String(savedUser?.email || "").toLowerCase() === email
            );
            if (index >= 0) {
                list[index] = { ...list[index], passwordHash };
            } else {
                list.push({ name: localUser.name || email.split("@")[0], email, passwordHash });
            }
            localStorage.setItem("recipehub_registered_users", JSON.stringify(list));
            form.reset();
            showMessage("Password updated successfully.", "success");
            RH.showToast("Password changed!", "success");
        } catch (error) {
            showMessage(error.message || "Could not save your password.", "error");
        } finally {
            RH.setButtonLoading(saveButton, false);
        }
    });
});
