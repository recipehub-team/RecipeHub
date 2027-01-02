/* ============================================================
   RecipeHub - Direct Chat with Cooks (chat.js)
   Uses Supabase `messages` table when available, with automatic
   localStorage fallback for standalone mode or before SQL migration.
   ============================================================ */

document.addEventListener("DOMContentLoaded", async () => {
    const threadListEl = document.getElementById("chatThreadList");
    const headerEl = document.getElementById("chatHeader");
    const messagesEl = document.getElementById("chatMessages");
    const composerForm = document.getElementById("chatComposerForm");
    const inputEl = document.getElementById("chatInput");
    const sendBtn = document.getElementById("chatSendBtn");
    const noticeEl = document.getElementById("chatStorageNotice");
    if (!threadListEl || !headerEl || !messagesEl || !composerForm) return;

    const RH = window.RecipeHub;
    const D = window.ChomEnData;
    const esc = (v) => (RH && RH.escapeHtml ? RH.escapeHtml(v) : String(v ?? ""));
    const useSupabase = Boolean(RH && typeof RH.isConfigured === "function" && RH.isConfigured());
    const LOCAL_CHATS_KEY = "recipehub_chats_v1";

    if (D && typeof D.initMobileNav === "function") D.initMobileNav();

    const params = new URLSearchParams(window.location.search);
    const paramUserId = (params.get("id") || "").trim();
    const paramCookName = (params.get("cook") || "").trim();
    const paramRecipeId = (params.get("recipe") || "").trim();

    function readLocalChats() {
        try {
            const raw = localStorage.getItem(LOCAL_CHATS_KEY);
            const parsed = raw ? JSON.parse(raw) : {};
            return parsed && typeof parsed === "object" ? parsed : {};
        } catch (_e) {
            return {};
        }
    }

    function writeLocalChats(map) {
        try {
            localStorage.setItem(LOCAL_CHATS_KEY, JSON.stringify(map));
        } catch (_e) {
            // Ignore storage errors
        }
    }

    function getLoggedInLocalUser() {
        try {
            const raw = localStorage.getItem("recipehub_user");
            const parsed = raw ? JSON.parse(raw) : null;
            return parsed && parsed.loggedIn ? parsed : null;
        } catch (_e) {
            return null;
        }
    }

    function formatMsgTime(isoOrText) {
        if (!isoOrText) return "";
        const d = new Date(isoOrText);
        if (Number.isNaN(d.getTime())) return String(isoOrText);
        const now = new Date();
        const sameDay =
            d.getFullYear() === now.getFullYear() &&
            d.getMonth() === now.getMonth() &&
            d.getDate() === now.getDate();
        if (sameDay) {
            return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
        }
        return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }

    function getAvatarUrl(profile) {
        const raw = String(profile?.avatar_url || profile?.avatar || "").trim();
        if (RH && RH.safeUrl && RH.safeUrl(raw)) return RH.safeUrl(raw);
        if (/^data:image\/(?:png|jpe?g|gif|webp);base64,/i.test(raw)) return raw;
        return "./images/profile.png";
    }

    function renderThreadList(threads, activeKey, onSelect) {
        if (!threads.length) {
            threadListEl.innerHTML = `<div class="chat-empty-small">No conversations yet.</div>`;
            return;
        }
        threadListEl.innerHTML = threads
            .map((t) => {
                const isActive = t.key === activeKey;
                const avatar = getAvatarUrl(t.partner);
                const name = t.partner.full_name || t.partner.username || t.partner.name || "Home Cook";
                const preview = t.lastMessage ? String(t.lastMessage).slice(0, 48) : "Start chatting...";
                const time = t.lastAt ? formatMsgTime(t.lastAt) : "";
                return `
                    <button type="button" class="chat-thread-item${isActive ? " active" : ""}" data-thread-key="${esc(t.key)}">
                        <img src="${esc(avatar)}" alt="${esc(name)}" class="chat-thread-avatar">
                        <div class="chat-thread-info">
                            <div class="chat-thread-top">
                                <strong>${esc(name)}</strong>
                                <small>${esc(time)}</small>
                            </div>
                            <span class="chat-thread-preview">${esc(preview)}</span>
                        </div>
                    </button>`;
            })
            .join("");

        threadListEl.querySelectorAll("[data-thread-key]").forEach((btn) => {
            btn.addEventListener("click", () => onSelect(btn.dataset.threadKey));
        });
    }

    function renderHeader(partner, profileHref, recipeContext) {
        const name = partner.full_name || partner.username || partner.name || "Home Cook";
        const avatar = getAvatarUrl(partner);
        const subtitle = partner.favorite_cuisine
            ? partner.favorite_cuisine
            : partner.username
                ? `@${partner.username}`
                : "Home Cook";

        const recipePill = recipeContext
            ? `<a href="./recipes.ditail.html?id=${encodeURIComponent(recipeContext.id)}" class="chat-recipe-pill">About: ${esc(recipeContext.title)}</a>`
            : "";

        headerEl.innerHTML = `
            <a href="${esc(profileHref)}" class="chat-header-partner" aria-label="View ${esc(name)}'s profile">
                <img src="${esc(avatar)}" alt="${esc(name)}" class="chat-header-avatar">
                <div>
                    <strong>${esc(name)}</strong>
                    <small>${esc(subtitle)}</small>
                </div>
            </a>
            ${recipePill}
        `;
    }

    function renderMessages(messages, myId, partnerName, onDelete) {
        if (!messages.length) {
            messagesEl.innerHTML = `
                <div class="chat-empty-state">
                    <div class="empty-icon">👋</div>
                    <h3>Say hello to ${esc(partnerName)}</h3>
                    <p>Ask about ingredients, substitutions, timing, or serving ideas.</p>
                </div>`;
            return;
        }
        messagesEl.innerHTML = messages
            .map((m) => {
                const isMine = m.sender_id === myId;
                const time = formatMsgTime(m.created_at);
                return `
                    <div class="chat-bubble-row${isMine ? " is-mine" : " is-theirs"}">
                        <div class="chat-bubble${isMine ? " is-mine" : " is-theirs"}">
                            <p>${esc(m.content)}</p>
                            <div class="chat-bubble-meta">
                                <small>${esc(time)}</small>
                                ${isMine && onDelete
                                    ? `<button type="button" class="chat-delete-btn" data-delete-msg="${esc(m.id)}" title="Delete message" aria-label="Delete message">Delete</button>`
                                    : ""
                                }
                            </div>
                        </div>
                    </div>`;
            })
            .join("");
        messagesEl.scrollTop = messagesEl.scrollHeight;

        if (onDelete) {
            messagesEl.querySelectorAll("[data-delete-msg]").forEach((btn) => {
                btn.addEventListener("click", () => onDelete(btn.dataset.deleteMsg));
            });
        }
    }

    function autoGrowComposer() {
        inputEl.style.height = "auto";
        inputEl.style.height = `${Math.min(inputEl.scrollHeight, 120)}px`;
    }

    inputEl.addEventListener("input", autoGrowComposer);
    inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            composerForm.requestSubmit();
        }
    });

    function showNotice(text) {
        if (!noticeEl) return;
        noticeEl.textContent = text;
        noticeEl.classList.remove("hidden");
    }

    // ------------------------------------------------------------
    // LOCAL CHAT MODE (catalog cooks or before SQL migration)
    // ------------------------------------------------------------
    function runLocalChat(currentUser, { initialCookName, initialUserId, initialPartner, noticeText } = {}) {
        if (noticeText) showNotice(noticeText);

        const myId = currentUser.id || currentUser.email || "me";
        const chats = readLocalChats();

        function findCatalogCook(name) {
            const recipes = D && typeof D.getPublishedRecipes === "function" ? D.getPublishedRecipes() : [];
            const needle = String(name || "").toLowerCase();
            const match = recipes.find((r) => r.author && String(r.author.name || "").toLowerCase() === needle);
            if (match && match.author) {
                return {
                    id: `cook:${match.author.name}`,
                    name: match.author.name,
                    avatar: match.author.avatar || "./images/User.png",
                    favorite_cuisine: match.author.cuisine || "Home Cooking",
                };
            }
            return {
                id: `cook:${name}`,
                name,
                avatar: "./images/User.png",
                favorite_cuisine: "Home Cooking",
            };
        }

        function findRecipeContext(recipeId) {
            if (!recipeId || !D || typeof D.getAllRecipes !== "function") return null;
            const found = D.getAllRecipes().find((r) => r.id === recipeId);
            return found ? { id: found.id, title: found.title } : null;
        }

        function ensureThread(key, partner) {
            if (!chats[key]) {
                chats[key] = { partner, messages: [] };
                writeLocalChats(chats);
            } else if (partner && !chats[key].partner?.name && partner.name) {
                chats[key].partner = partner;
                writeLocalChats(chats);
            }
        }

        let activeKey = "";
        if (initialUserId) {
            activeKey = `uid:${initialUserId}`;
            ensureThread(activeKey, initialPartner || { id: initialUserId, name: "Home Cook", avatar: "./images/profile.png" });
        } else if (initialCookName) {
            activeKey = `cook:${initialCookName.toLowerCase()}`;
            ensureThread(activeKey, findCatalogCook(initialCookName));
        }

        const recipeContext = findRecipeContext(paramRecipeId);

        function getThreads() {
            return Object.entries(chats)
                .map(([key, thread]) => {
                    const msgs = Array.isArray(thread.messages) ? thread.messages : [];
                    const last = msgs[msgs.length - 1];
                    return {
                        key,
                        partner: thread.partner || { name: "Home Cook", avatar: "./images/profile.png" },
                        lastMessage: last ? last.content : "",
                        lastAt: last ? last.created_at : "",
                    };
                })
                .sort((a, b) => new Date(b.lastAt || 0) - new Date(a.lastAt || 0));
        }

        function selectThread(key) {
            activeKey = key;
            const thread = chats[key];
            if (!thread) return;
            const partner = thread.partner || { name: "Home Cook" };
            const name = partner.full_name || partner.username || partner.name || "Home Cook";
            const profileHref = key.startsWith("uid:")
                ? `./profile.html?id=${encodeURIComponent(key.slice(4))}`
                : `./profile.html?cook=${encodeURIComponent(name)}`;

            renderThreadList(getThreads(), activeKey, selectThread);
            renderHeader(partner, profileHref, recipeContext);
            composerForm.classList.remove("hidden");
            renderMessages(thread.messages || [], myId, name, (msgId) => {
                thread.messages = (thread.messages || []).filter((m) => m.id !== msgId);
                writeLocalChats(chats);
                selectThread(key);
            });
        }

        const threads = getThreads();
        if (!activeKey && threads.length) activeKey = threads[0].key;
        renderThreadList(threads, activeKey, selectThread);
        if (activeKey && chats[activeKey]) {
            selectThread(activeKey);
        }

        composerForm.onsubmit = (e) => {
            e.preventDefault();
            if (!activeKey || !chats[activeKey]) return;
            const content = inputEl.value.trim();
            if (!content) return;
            chats[activeKey].messages = Array.isArray(chats[activeKey].messages) ? chats[activeKey].messages : [];
            chats[activeKey].messages.push({
                id: `msg-${Date.now()}`,
                sender_id: myId,
                content,
                created_at: new Date().toISOString(),
            });
            writeLocalChats(chats);
            inputEl.value = "";
            autoGrowComposer();
            selectThread(activeKey);
        };
    }

    // ------------------------------------------------------------
    // STANDALONE MODE (no Supabase configured)
    // ------------------------------------------------------------
    if (!useSupabase) {
        const localUser = getLoggedInLocalUser();
        if (!localUser) {
            const next = encodeURIComponent(window.location.pathname.split("/").pop() + window.location.search);
            document.getElementById("chatGuardContainer").innerHTML = `
                <div class="card" style="max-width:540px;margin:32px auto;padding:40px 28px;text-align:center;">
                    <div style="font-size:44px;margin-bottom:14px;" aria-hidden="true">🔒</div>
                    <h2 style="font-size:22px;color:var(--dark-green);margin-bottom:10px;">Please log in to chat</h2>
                    <p style="font-size:14px;color:var(--text-soft);line-height:1.6;margin-bottom:24px;">
                        Log in to send messages to cooks on RecipeHub.
                    </p>
                    <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
                        <a href="./login.html?next=${next}" class="btn btn-primary">Log in</a>
                        <a href="./register.html?next=${next}" class="btn btn-outline">Register</a>
                    </div>
                </div>`;
            return;
        }
        runLocalChat(localUser, { initialCookName: paramCookName, initialUserId: paramUserId });
        return;
    }

    // ------------------------------------------------------------
    // SUPABASE MODE
    // ------------------------------------------------------------
    if (paramCookName && !paramUserId) {
        await RH.auth.init();
        const user = RH.auth.user || getLoggedInLocalUser();
        if (!user) {
            const next = encodeURIComponent(`chat.html${window.location.search}`);
            window.location.href = `./login.html?next=${next}`;
            return;
        }
        runLocalChat(
            { id: user.id || user.email, email: user.email, name: RH.auth.profile?.full_name || user.name || "Me" },
            { initialCookName: paramCookName }
        );
        return;
    }

    const ok = await RH.auth.requireAuth();
    if (!ok) return;

    const me = RH.auth.user;
    const isMissingMessagesTable = (err) => {
        const msg = String(err?.message || "").toLowerCase();
        return err?.code === "42P01" || err?.code === "PGRST205" || msg.includes("public.messages") || msg.includes("messages");
    };

    let activePartnerId = paramUserId && paramUserId !== me.id ? paramUserId : "";
    let partnersById = new Map();
    let allMessages = [];
    let recipeContext = null;

    if (paramRecipeId) {
        const { data: rec } = await RH.supabase
            .from("recipes")
            .select("id, title")
            .eq("id", paramRecipeId)
            .maybeSingle();
        if (rec) recipeContext = rec;
    }

    async function ensurePartnerProfile(userId) {
        if (!userId || partnersById.has(userId)) return partnersById.get(userId);
        const { data } = await RH.supabase
            .from("profiles")
            .select("id, username, full_name, avatar_url, favorite_cuisine")
            .eq("id", userId)
            .maybeSingle();
        if (data) partnersById.set(userId, data);
        return data;
    }

    function buildThreadsFromMessages() {
        const map = new Map();
        allMessages.forEach((m) => {
            const otherId = m.sender_id === me.id ? m.receiver_id : m.sender_id;
            if (!otherId) return;
            const prev = map.get(otherId);
            if (!prev || new Date(m.created_at) >= new Date(prev.lastAt)) {
                map.set(otherId, {
                    key: otherId,
                    partner: partnersById.get(otherId) || { id: otherId, full_name: "Home Cook" },
                    lastMessage: m.content,
                    lastAt: m.created_at,
                });
            }
        });
        if (activePartnerId && !map.has(activePartnerId)) {
            map.set(activePartnerId, {
                key: activePartnerId,
                partner: partnersById.get(activePartnerId) || { id: activePartnerId, full_name: "Home Cook" },
                lastMessage: "",
                lastAt: "",
            });
        }
        return Array.from(map.values()).sort((a, b) => new Date(b.lastAt || 0) - new Date(a.lastAt || 0));
    }

    function renderActiveView() {
        const threads = buildThreadsFromMessages();
        if (!activePartnerId && threads.length) {
            activePartnerId = threads[0].key;
        }
        renderThreadList(threads, activePartnerId, (nextId) => {
            activePartnerId = nextId;
            renderActiveView();
        });

        if (!activePartnerId) {
            composerForm.classList.add("hidden");
            return;
        }

        const partner = partnersById.get(activePartnerId) || { id: activePartnerId, full_name: "Home Cook" };
        const name = partner.full_name || partner.username || "Home Cook";
        renderHeader(partner, `./profile.html?id=${encodeURIComponent(activePartnerId)}`, recipeContext);
        composerForm.classList.remove("hidden");

        const threadMessages = allMessages
            .filter(
                (m) =>
                    (m.sender_id === me.id && m.receiver_id === activePartnerId) ||
                    (m.sender_id === activePartnerId && m.receiver_id === me.id)
            )
            .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

        renderMessages(threadMessages, me.id, name, async (msgId) => {
            const { error } = await RH.supabase.from("messages").delete().eq("id", msgId);
            if (error) {
                RH.showToast(error.message || "Could not delete message.", "error");
                return;
            }
            allMessages = allMessages.filter((m) => m.id !== msgId);
            renderActiveView();
        });
    }

    async function loadSupabaseMessages() {
        const { data, error } = await RH.supabase
            .from("messages")
            .select("id, sender_id, receiver_id, recipe_id, content, created_at")
            .or(`sender_id.eq.${me.id},receiver_id.eq.${me.id}`)
            .order("created_at", { ascending: true });

        if (error) {
            if (isMissingMessagesTable(error)) {
                const partner = activePartnerId ? await ensurePartnerProfile(activePartnerId) : null;
                runLocalChat(
                    { id: me.id, email: me.email, name: RH.auth.profile?.full_name || me.email },
                    {
                        initialUserId: activePartnerId,
                        initialPartner: partner,
                        noticeText: "Messages are saved in this browser until you run the new messages table SQL from backend/supabase-setup.sql in Supabase.",
                    }
                );
                return false;
            }
            RH.showToast(error.message || "Could not load messages.", "error");
            return false;
        }

        allMessages = data || [];
        const ids = new Set();
        allMessages.forEach((m) => {
            ids.add(m.sender_id === me.id ? m.receiver_id : m.sender_id);
        });
        if (activePartnerId) ids.add(activePartnerId);

        if (ids.size) {
            const { data: profiles } = await RH.supabase
                .from("profiles")
                .select("id, username, full_name, avatar_url, favorite_cuisine")
                .in("id", Array.from(ids));
            (profiles || []).forEach((p) => partnersById.set(p.id, p));
        }

        renderActiveView();
        return true;
    }

    const loaded = await loadSupabaseMessages();
    if (!loaded) return;

    // Mark incoming messages as seen so profile notification badge clears
    try {
        localStorage.setItem(`recipehub_chat_last_seen_${me.id}`, new Date().toISOString());
    } catch (_e) {
        // Ignore storage errors
    }

    composerForm.onsubmit = async (e) => {
        e.preventDefault();
        if (!activePartnerId) return;
        const content = inputEl.value.trim();
        if (!content) return;

        sendBtn.disabled = true;
        try {
            const { data, error } = await RH.supabase
                .from("messages")
                .insert({
                    sender_id: me.id,
                    receiver_id: activePartnerId,
                    recipe_id: recipeContext ? recipeContext.id : null,
                    content,
                })
                .select("id, sender_id, receiver_id, recipe_id, content, created_at")
                .single();

            if (error) throw error;
            if (data) allMessages.push(data);
            inputEl.value = "";
            autoGrowComposer();
            renderActiveView();
        } catch (err) {
            RH.showToast(err.message || "Could not send message.", "error");
        } finally {
            sendBtn.disabled = false;
            inputEl.focus();
        }
    };

    // Live updates via Supabase Realtime when new messages arrive
    if (RH.supabase && typeof RH.supabase.channel === "function") {
        RH.supabase
            .channel(`chat-${me.id}`)
            .on(
                "postgres_changes",
                { event: "INSERT", schema: "public", table: "messages" },
                async (payload) => {
                    const row = payload.new;
                    if (!row || (row.sender_id !== me.id && row.receiver_id !== me.id)) return;
                    if (allMessages.some((m) => m.id === row.id)) return;
                    const otherId = row.sender_id === me.id ? row.receiver_id : row.sender_id;
                    await ensurePartnerProfile(otherId);
                    allMessages.push(row);
                    renderActiveView();
                }
            )
            .on(
                "postgres_changes",
                { event: "DELETE", schema: "public", table: "messages" },
                (payload) => {
                    const deletedId = payload.old?.id;
                    if (!deletedId) return;
                    allMessages = allMessages.filter((m) => m.id !== deletedId);
                    renderActiveView();
                }
            )
            .subscribe();
    }
});
