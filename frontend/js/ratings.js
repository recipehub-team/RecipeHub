// Star rating (1 to 5) under the Like button on the recipe detail page
(() => {
    const RH = window.RecipeHub;
    const recipeId = new URLSearchParams(location.search).get("id");
    const container = document.getElementById("recipeDetailContainer") || document.body;
    // Sample recipes have text ids and are not in the database
    if (!RH?.isConfigured() || !/^[0-9a-f-]{36}$/i.test(recipeId || "")) return;

    async function render(box) {
        await RH.auth.init();
        const { data, error } = await RH.supabase.from("ratings").select("user_id, stars").eq("recipe_id", recipeId);
        if (error) {
            box.textContent = "Could not load ratings.";
            return;
        }
        const average = data.length ? data.reduce((sum, r) => sum + r.stars, 0) / data.length : 0;
        const mine = data.find((r) => r.user_id === RH.auth.user?.id)?.stars || 0;
        const stars = [1, 2, 3, 4, 5].map((n) =>
            `<button type="button" data-star="${n}" aria-label="Rate ${n} out of 5" aria-pressed="${n === mine}"
                style="background:none;border:0;padding:0 2px;cursor:pointer;font-size:26px;color:#e8a317;">${n <= mine ? "★" : "☆"}</button>`
        ).join("");
        box.innerHTML = `<strong>Your rating:</strong> ${stars}
            <small>${data.length ? `Average ${average.toFixed(1)} (${data.length})` : "No ratings yet"}</small>`;

        box.querySelectorAll("[data-star]").forEach((button) => {
            button.addEventListener("click", async () => {
                if (!RH.auth.user) return RH.showToast("Please log in to rate recipes.");
                const { error: saveError } = await RH.supabase.from("ratings").upsert(
                    { recipe_id: recipeId, user_id: RH.auth.user.id, stars: Number(button.dataset.star) },
                    { onConflict: "recipe_id,user_id" }
                );
                if (saveError) return RH.showToast("Could not save. You can't rate your own recipe.", "error");
                RH.showToast("Rating saved.", "success");
                render(box);
            });
        });
    }

    // The detail page is drawn after loading, so wait for the Like button
    const observer = new MutationObserver(attach);
    function attach() {
        const like = document.getElementById("detailLikeBtn");
        if (!like) return;
        observer.disconnect();
        const box = document.createElement("div");
        box.style.margin = "12px 0";
        like.parentElement.after(box);
        render(box);
    }
    observer.observe(container, { childList: true, subtree: true });
    attach();
})();
