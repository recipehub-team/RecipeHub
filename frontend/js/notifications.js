/* ============================================================
   RecipeHub - Notifications Page Logic (notifications.js)
   Shows incoming chat messages, comments, and likes on your recipes.
   ============================================================ */

document.addEventListener("DOMContentLoaded", async () => {
    const listEl = document.getElementById("notifPageList");
    const pageBadge = document.getElementById("notifPageBadge");
    const markReadBtn = document.getElementById("markAllNotifsReadBtn");
    const guardContainer = document.getElementById("notifGuardContainer");
    if (!listEl) return;

    const RH = window.RecipeHub;
    const D = window.ChomEnData;
    const useSupabase = Boolean(RH && typeof RH.isConfigured === "function" && RH.isConfigured());
    if (D && typeof D.initMobileNav === "function") D.initMobileNav();

    if (!useSupabase) {
        if (guardContainer) {
            listEl.innerHTML = `<p class="profile-notif-empty">Notifications require a connected Supabase backend.</p>`;
        }
        return;
    }

    const ok = await RH.auth.requireAuth();
    if (!ok) return;

    const user = RH.auth.user;
    const notifsSeenKey = `recipehub_notifs_last_seen_${user.id}`;
    const chatSeenKey = `recipehub_chat_last_seen_${user.id}`;
    const seenLikesKey = `recipehub_seen_like_ids_${user.id}`;

    const readStr = (k) => {
        try { return localStorage.getItem(k) || ""; } catch (_e) { return ""; }
    };
    const readArr = (k) => {
        try {
            const parsed = JSON.parse(localStorage.getItem(k) || "[]");
            return Array.isArray(parsed) ? parsed : [];
        } catch (_e) { return []; }
    };

    const notifications = [];
    const userIds = new Set();
    const recipeTitleMap = new Map();
    const actorsMap = new Map();
    let activeFilter = "all";

    try {
        const { data: myRecipes } = await RH.supabase
            .from("recipes")
            .select("id, title")
            .eq("user_id", user.id);

        const myRecipeIds = (myRecipes || []).map((r) => {
            recipeTitleMap.set(r.id, r.title || "your recipe");
            return r.id;
        });

        // 1. Incoming chat messages
        const { data: incomingMsgs, error: msgErr } = await RH.supabase
            .from("messages")
            .select("id, sender_id, content, created_at")
            .eq("receiver_id", user.id)
            .order("created_at", { ascending: false })
            .limit(30);

        if (!msgErr && Array.isArray(incomingMsgs)) {
            incomingMsgs.forEach((m) => {
                if (m.sender_id) userIds.add(m.sender_id);
                notifications.push({
                    type: "message",
                    id: m.id,
                    actorId: m.sender_id,
                    text: m.content,
                    createdAt: m.created_at,
                    href: `./chat.html?id=${encodeURIComponent(m.sender_id)}`,
                });
            });
        }

        // 2. Comments & 3. Likes on my recipes
        if (myRecipeIds.length) {
            const { data: commentRows, error: cErr } = await RH.supabase
                .from("comments")
                .select("id, recipe_id, user_id, content, created_at")
                .in("recipe_id", myRecipeIds)
                .neq("user_id", user.id)
                .order("created_at", { ascending: false })
                .limit(30);

            if (!cErr && Array.isArray(commentRows)) {
                commentRows.forEach((c) => {
                    if (c.user_id) userIds.add(c.user_id);
                    notifications.push({
                        type: "comment",
                        id: c.id,
                        actorId: c.user_id,
                        recipeTitle: recipeTitleMap.get(c.recipe_id) || "your recipe",
                        text: c.content,
                        createdAt: c.created_at,
                        href: `./recipes.ditail.html?id=${encodeURIComponent(c.recipe_id)}#commentsSection`,
                    });
                });
            }

            const { data: likeRows, error: lErr } = await RH.supabase
                .from("likes")
                .select("id, recipe_id, user_id")
                .in("recipe_id", myRecipeIds)
                .neq("user_id", user.id)
                .limit(30);

            if (!lErr && Array.isArray(likeRows)) {
                likeRows.forEach((l) => {
                    if (l.user_id) userIds.add(l.user_id);
                    const title = recipeTitleMap.get(l.recipe_id) || "your recipe";
                    notifications.push({
                        type: "like",
                        id: l.id,
                        actorId: l.user_id,
                        recipeTitle: title,
                        text: `Liked "${title}"`,
                        createdAt: "",
                        href: `./recipes.ditail.html?id=${encodeURIComponent(l.recipe_id)}`,
                    });
                });
            }
        }

        if (userIds.size) {
            const { data: actors } = await RH.supabase
                .from("profiles")
                .select("id, full_name, username, avatar_url")
                .in("id", Array.from(userIds));
            (actors || []).forEach((a) => actorsMap.set(a.id, a));
        }

        notifications.sort((a, b) => {
            const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return tb - ta;
        });
    } catch (err) {
        console.warn("Could not load notifications:", err);
        listEl.innerHTML = `<p class="profile-notif-empty">Could not load notifications right now.</p>`;
        return;
    }

    function isUnread(item, notifsSeen, chatSeen, seenLikes) {
        if (item.type === "like") return !seenLikes.has(item.id);
        if (item.type === "message") {
            const cutoff = chatSeen && (!notifsSeen || new Date(chatSeen) > new Date(notifsSeen))
                ? chatSeen
                : notifsSeen;
            return !cutoff || new Date(item.createdAt) > new Date(cutoff);
        }
        return !notifsSeen || new Date(item.createdAt) > new Date(notifsSeen);
    }

    function render() {
        const notifsSeen = readStr(notifsSeenKey);
        const chatSeen = readStr(chatSeenKey);
        const seenLikes = new Set(readArr(seenLikesKey));

        const unreadTotal = notifications.filter((n) => isUnread(n, notifsSeen, chatSeen, seenLikes)).length;
        if (pageBadge) {
            pageBadge.textContent = String(unreadTotal);
            pageBadge.classList.toggle("hidden", unreadTotal === 0);
        }
        if (markReadBtn) {
            markReadBtn.classList.toggle("hidden", unreadTotal === 0);
        }

        const filtered = activeFilter === "all"
            ? notifications
            : notifications.filter((n) => n.type === activeFilter);

        if (!filtered.length) {
            listEl.innerHTML = `<p class="profile-notif-empty">No ${activeFilter === "all" ? "" : `${activeFilter} `}notifications yet.</p>`;
            return;
        }

        listEl.innerHTML = filtered
            .map((item) => {
                const actor = actorsMap.get(item.actorId) || {};
                const name = actor.full_name || actor.username || "Home Cook";
                const avatar = RH.safeUrl(actor.avatar_url) || "./images/profile.png";
                const unread = isUnread(item, notifsSeen, chatSeen, seenLikes);
                const title =
                    item.type === "message"
                        ? `💬 ${name} sent you a message`
                        : item.type === "comment"
                            ? `💭 ${name} commented on ${item.recipeTitle}`
                            : `❤️ ${name} liked ${item.recipeTitle}`;
                const timeText = item.createdAt ? RH.formatTimeAgo(item.createdAt) : "Recent";

                return `
                    <a href="${RH.escapeHtml(item.href)}" class="profile-notif-item${unread ? " is-unread" : ""}">
                        <img src="${RH.escapeHtml(avatar)}" alt="${RH.escapeHtml(name)}" class="profile-notif-avatar">
                        <div class="profile-notif-body">
                            <strong>${RH.escapeHtml(title)}</strong>
                            <p>${RH.escapeHtml(item.text)}</p>
                        </div>
                        <span class="profile-notif-time">${RH.escapeHtml(timeText)}</span>
                    </a>`;
            })
            .join("");
    }

    document.querySelectorAll("[data-notif-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
            activeFilter = btn.dataset.notifFilter || "all";
            document.querySelectorAll("[data-notif-filter]").forEach((b) => {
                b.classList.toggle("active", b === btn);
            });
            render();
        });
    });

    if (markReadBtn) {
        markReadBtn.addEventListener("click", () => {
            const now = new Date().toISOString();
            const allLikeIds = notifications.filter((n) => n.type === "like").map((n) => n.id);
            try {
                localStorage.setItem(notifsSeenKey, now);
                localStorage.setItem(chatSeenKey, now);
                localStorage.setItem(seenLikesKey, JSON.stringify(allLikeIds));
            } catch (_e) {
                // Ignore storage errors
            }
            render();
            window.RecipeHubNotifs?.refresh?.();
        });
    }

    render();
    window.RecipeHubNotifs?.refresh?.();
});
