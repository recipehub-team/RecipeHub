// The admin's own account: name and password.
document.addEventListener("DOMContentLoaded", async () => {
    if (!(await window.adminGate())) return;
    const RH = window.RecipeHub;
    const $ = (id) => document.getElementById(id);
    const { user, profile } = RH.auth;

    $("accountContent").classList.remove("hidden");
    $("accountEmail").value = user.email;
    $("accountName").value = profile.full_name || "";
    $("accountRole").textContent = profile.role;
    $("accountJoined").textContent = RH.formatDate(profile.created_at);

    // Runs one save and reports the result
    function onSubmit(formId, save, done) {
        $(formId).addEventListener("submit", async (event) => {
            event.preventDefault();
            const button = $(formId).querySelector("button");
            button.disabled = true;
            try {
                const { error } = await save();
                if (error) throw error;
                RH.showToast(done, "success");
            } catch (error) {
                RH.showToast(error.message || "Could not save.", "error");
            } finally {
                button.disabled = false;
            }
        });
    }

    onSubmit("nameForm",
        () => window.sb.from("profiles").update({ full_name: $("accountName").value.trim() }).eq("id", user.id),
        "Name saved.");

    onSubmit("passwordForm", async () => {
        const password = $("newPassword").value;
        if (password !== $("confirmPassword").value) return { error: new Error("The two passwords do not match.") };
        const result = await window.sb.auth.updateUser({ password });
        if (!result.error) $("passwordForm").reset();
        return result;
    }, "Password changed.");
});
