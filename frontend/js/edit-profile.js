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
    const form = document.getElementById("editProfileForm");
    const alertBox = document.getElementById("editProfileAlert");
    const saveButton = document.getElementById("saveEditProfileBtn");
    const fields = {
        fullName: document.getElementById("editProfileFullName"),
        username: document.getElementById("editProfileUsername"),
        email: document.getElementById("editProfileEmail"),
        cuisine: document.getElementById("editProfileCuisine"),
        bio: document.getElementById("editProfileBio"),
    };

    const showMessage = (text, type) => {
        alertBox.className = `alert alert-${type}`;
        alertBox.textContent = text;
        alertBox.classList.remove("hidden");
    };
    const showUsernameConflict = (error) => {
        if (error.code === "23505") {
            throw new Error("That username is already taken. Please choose another one.");
        }
        throw error;
    };
    const validate = () => {
        const fullName = fields.fullName.value.trim();
        const username = fields.username.value.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
        if (fullName.length < 2) throw new Error("Full name must be at least 2 characters.");
        if (username.length < 3) {
            throw new Error("Username must be at least 3 characters (letters, numbers, underscore).");
        }
        return {
            full_name: fullName,
            username,
            favorite_cuisine: fields.cuisine.value.trim(),
            bio: fields.bio.value.trim(),
        };
    };

    if (RH.isConfigured()) {
        if (!(await RH.auth.requireAuth())) return;
        const user = RH.auth.user;
        const profile = RH.auth.profile || (await RH.auth.refreshProfile());
        if (!profile) {
            showMessage("Your profile could not be found. Please contact support.", "error");
            return;
        }
        fields.fullName.value = profile.full_name || "";
        fields.username.value = profile.username || "";
        fields.email.value = user.email || "";
        fields.cuisine.value = profile.favorite_cuisine || "";
        fields.bio.value = profile.bio || "";
        if (RH.auth.legacyUsernameConflict) {
            showMessage("Your previous username is already in use. Choose a different username.", "info");
        }

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            alertBox.classList.add("hidden");
            let updates;
            try {
                updates = validate();
            } catch (error) {
                showMessage(error.message, "error");
                return;
            }

            RH.setButtonLoading(saveButton, true, "Saving...");
            try {
                const { data, error } = await RH.supabase
                    .from("profiles")
                    .update(updates)
                    .eq("id", user.id)
                    .select()
                    .single();
                if (error) {
                    if (error.code === "23505") showUsernameConflict(error);
                    throw error;
                }
                RH.auth.profile = data;
                RH.renderNavbarAuth();
                showMessage("Profile saved successfully.", "success");
                RH.showToast("Profile saved successfully!", "success");
            } catch (error) {
                showMessage(error.message || "Could not update your profile.", "error");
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
        const next = encodeURIComponent("edit-profile.html");
        window.location.href = `./login.html?next=${next}`;
        return;
    }

    fields.fullName.value = localUser.name || "";
    fields.username.value = localUser.username || "";
    fields.email.value = localUser.email || "";
    fields.cuisine.value = localUser.cuisine || "";
    fields.bio.value = localUser.bio || "";

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        alertBox.classList.add("hidden");
        let updates;
        try {
            updates = validate();
            localUser = {
                ...localUser,
                name: updates.full_name,
                username: updates.username,
                cuisine: updates.favorite_cuisine,
                bio: updates.bio,
            };
            localStorage.setItem("recipehub_user", JSON.stringify(localUser));
        } catch (error) {
            showMessage(error.message || "Could not save your profile in this browser.", "error");
            return;
        }
        window.renderLocalAuthNav?.();
        showMessage("Profile saved successfully.", "success");
        RH.showToast("Profile saved successfully!", "success");
    });
});
