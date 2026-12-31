// Shared by the admin pages: asks for email and password, then shows the admin menu.
// This form is for convenience; the database still decides who is admin.
window.adminGate = async function adminGate() {
    const RH = window.RecipeHub;
    const $ = (id) => document.getElementById(id);
    const ENTERED = "recipehub_admin_entered";
    const message = (text) => {
        const box = $("adminMessage");
        box.className = `alert alert-error${text ? "" : " hidden"}`;
        box.textContent = text;
    };
    const signOut = async () => {
        await window.sb.auth.signOut({ scope: "local" });
        localStorage.removeItem("recipehub_user");
        sessionStorage.removeItem(ENTERED);
    };

    if (!RH.isConfigured()) {
        message("Database is not connected.");
        return false;
    }
    try {
        await RH.auth.init();
    } catch (_error) {
        message("Could not verify your sign-in. Please try again.");
        return false;
    }

    if (RH.auth.user && RH.auth.isAdmin() && sessionStorage.getItem(ENTERED) === RH.auth.user.id) {
        $("adminMenu").classList.remove("hidden");
        $("adminLogout").addEventListener("click", async () => {
            await signOut();
            location.href = "./admin.html";
        });
        return true;
    }

    sessionStorage.removeItem(ENTERED);
    const form = document.createElement("form");
    form.className = "card admin-login";
    form.innerHTML = `
        <h2>Admin sign in</h2>
        <label for="adminLoginEmail" class="form-label">Email</label>
        <input type="email" id="adminLoginEmail" class="form-control" required autocomplete="username">
        <label for="adminLoginPassword" class="form-label">Password</label>
        <input type="password" id="adminLoginPassword" class="form-control" required autocomplete="current-password">
        <button type="submit" class="btn btn-primary">Sign in</button>`;
    $("adminMessage").after(form);
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const button = form.querySelector("button");
        button.disabled = true;
        message("");
        try {
            const { data, error } = await window.sb.auth.signInWithPassword({
                email: $("adminLoginEmail").value.trim(),
                password: $("adminLoginPassword").value,
            });
            if (error) throw error;
            const { data: profile, error: profileError } = await window.sb
                .from("profiles").select("role").eq("id", data.user.id).maybeSingle();
            if (profileError) throw profileError;
            if (profile?.role !== "admin") {
                await signOut();
                throw new Error("This account is not an admin.");
            }
            sessionStorage.setItem(ENTERED, data.user.id);
            window.appAuth?.saveUser(data.user);
            location.reload();
        } catch (error) {
            message(error.message || "Could not sign in. Please try again.");
            button.disabled = false;
        }
    });
    return false;
};
