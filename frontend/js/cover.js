// Lets the logged-in user change the cover photo on the profile page
(async () => {
    const RH = window.RecipeHub;
    const banner = document.querySelector(".profile-cover-banner");
    if (!banner || !RH?.isConfigured()) return;
    await RH.auth.init();
    if (!RH.auth.user) return;

    function show(url) {
        if (!RH.safeUrl(url)) return;
        banner.style.background = `url("${encodeURI(url)}") center / cover no-repeat`;
    }
    show(RH.auth.profile?.cover_url);

    const button = document.createElement("button");
    button.type = "button";
    button.id = "changeCoverBtn";
    button.className = "btn btn-accent btn-sm";
    button.textContent = "Change cover";
    button.style.marginLeft = "8px";

    const input = document.createElement("input");
    input.type = "file";
    input.id = "coverFile";
    input.accept = "image/jpeg,image/png,image/webp";
    input.hidden = true;

    banner.append(button, input);
    button.addEventListener("click", () => input.click());

    input.addEventListener("change", async () => {
        const file = input.files[0];
        if (!file) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 3 * 1024 * 1024) {
            return RH.showToast("Choose a JPG, PNG or WebP image under 3 MB.", "error");
        }
        button.disabled = true;
        try {
            const oldPath = RH.auth.profile?.cover_path;
            const uploaded = await RH.storage.uploadAvatar(RH.auth.user.id, file);
            const { error } = await RH.supabase
                .from("profiles")
                .update({ cover_url: uploaded.url, cover_path: uploaded.path })
                .eq("id", RH.auth.user.id);
            if (error) throw error;
            if (oldPath) await RH.storage.removeFile("avatars", oldPath);
            await RH.auth.refreshProfile();
            show(uploaded.url);
            RH.showToast("Cover photo updated.", "success");
        } catch (error) {
            RH.showToast(error.message || "Could not upload the cover.", "error");
        } finally {
            button.disabled = false;
            input.value = "";
        }
    });
})();
