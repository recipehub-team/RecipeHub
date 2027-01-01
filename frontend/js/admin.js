// Admin dashboard. The database decides who is admin; this file only displays data.
document.addEventListener("DOMContentLoaded", async () => {
    const RH = window.RecipeHub;
    const $ = (id) => document.getElementById(id);
    const esc = RH.escapeHtml;
    const message = (text) => {
        const box = $("adminMessage");
        box.className = `alert alert-error${text ? "" : " hidden"}`;
        box.textContent = text;
    };
    if (!(await window.adminGate())) return;

    $("adminRefresh").classList.remove("hidden");

    let data = { users: [], recipes: [], comments: [] };
    let tab = "users";
    let sort = null; // { column, direction } once a heading is clicked
    let page = 1;
    const PAGE_SIZE = 10;
    const badge = (text, tone) => `<span class="badge badge-${tone}">${esc(text)}</span>`;

    const date = (v) => (v ? RH.formatDate(v) : "—");
    const link = (id, title) => `<a href="./recipes.ditail.html?id=${esc(id)}">${esc(title)}</a>`;
    const remove = (type, id) => `<button type="button" class="btn btn-danger-outline btn-sm" data-delete="${type}" data-id="${esc(id)}">Delete</button>`;

    const views = {
        users: {
            head: ["Name", "Email", "Username", "Bio", "Cuisine", "Role", "Joined", "Last login", "Recipes", "Comments", "Likes", "Ratings", ""],
            row: (u) => [esc(u.full_name || "—"), esc(u.email), esc(u.username || "—"), esc(u.bio || "—"), esc(u.favorite_cuisine || "—"),
            badge(u.role, u.role === "admin" ? "gold" : "green"), date(u.joined), date(u.last_login), u.recipes, u.comments, u.likes, u.ratings,
            u.role === "admin" ? "" : remove("users", u.id)],
            text: (u) => [u.full_name, u.email, u.username, u.role],
            sort: ["full_name", "email", "username", "bio", "favorite_cuisine", "role", "joined", "last_login", "recipes", "comments", "likes", "ratings"]
                .map((key) => (u) => u[key]),
        },
        recipes: {
            head: ["Title", "Author", "Category", "Status", "Created", ""],
            row: (r) => [link(r.id, r.title), esc(r.profiles?.full_name || "—"), esc(r.category || "—"), badge(r.status, r.status === "published" ? "green" : "gray"), date(r.created_at), remove("recipes", r.id)],
            text: (r) => [r.title, r.profiles?.full_name, r.category, r.status],
            sort: [(r) => r.title, (r) => r.profiles?.full_name, (r) => r.category, (r) => r.status, (r) => r.created_at],
        },
        comments: {
            head: ["Comment", "By", "Recipe", "Date", ""],
            row: (c) => [esc(c.content), esc(c.profiles?.full_name || "—"), link(c.recipe_id, c.recipes?.title || "—"), date(c.created_at), remove("comments", c.id)],
            text: (c) => [c.content, c.profiles?.full_name, c.recipes?.title],
            sort: [(c) => c.content, (c) => c.profiles?.full_name, (c) => c.recipes?.title, (c) => c.created_at],
        },
    };

    function matching() {
        const term = $("adminSearch").value.trim().toLowerCase();
        const items = data[tab].filter((item) => views[tab].text(item).join(" ").toLowerCase().includes(term));
        if (!sort) return items;
        const value = views[tab].sort[sort.column];
        return items.sort((a, b) => {
            const x = value(a) ?? "";
            const y = value(b) ?? "";
            const order = typeof x === "number" ? x - y : String(x).localeCompare(String(y));
            return order * sort.direction;
        });
    }

    function render() {
        const view = views[tab];
        const items = matching();
        const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
        page = Math.min(page, pages);
        const shown = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
        $("adminHead").innerHTML = `<tr>${view.head.map((h, i) => {
            if (!h) return "<th></th>";
            const active = sort?.column === i;
            const state = active ? (sort.direction === 1 ? "ascending" : "descending") : "none";
            const arrow = active ? (sort.direction === 1 ? " ▲" : " ▼") : "";
            return `<th aria-sort="${state}"><button type="button" data-sort="${i}">${h}${arrow}</button></th>`;
        }).join("")}</tr>`;
        $("adminPage").textContent = `Page ${page} of ${pages}`;
        $("adminPrev").disabled = page === 1;
        $("adminNext").disabled = page === pages;
        $("adminBody").innerHTML = shown.length
            ? shown.map((i) => `<tr>${view.row(i).map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")
            : `<tr><td colspan="${view.head.length}">Nothing found.</td></tr>`;
        document.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === tab));
        // "Add member" belongs to the Members tab only.
        $("adminAddToggle").classList.toggle("hidden", tab !== "users");
        if (tab !== "users") showAddForm(false);
        document.querySelectorAll("[data-view]").forEach((b) =>
            b.setAttribute("aria-selected", String(b.dataset.view === tab)));
        const total = data[tab].length;
        $("adminResultCount").textContent =
            `Showing ${items.length} of ${total} ${tab}`;
        $("statUsers").textContent = data.users.length;
        $("statRecipes").textContent = data.recipes.length;
        $("statComments").textContent = data.comments.length;
    }

    function showAddForm(open) {
        $("adminAddForm").classList.toggle("hidden", !open);
        $("adminAddToggle").setAttribute("aria-expanded", String(open));
    }

    // A second, memory-only connection: signing the new member up on window.sb
    // would replace the admin's own login with the new account.
    let signupClient = null;
    function newMemberClient() {
        signupClient ||= window.supabase.createClient(
            window.APP_CONFIG.SUPABASE_URL,
            window.APP_CONFIG.SUPABASE_PUBLISHABLE_KEY,
            { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "recipehub_add_member" } }
        );
        return signupClient;
    }

    $("adminAddToggle").addEventListener("click", () => showAddForm($("adminAddForm").classList.contains("hidden")));

    $("adminAddForm").addEventListener("submit", async (event) => {
        event.preventDefault();
        const form = event.target;
        const button = form.querySelector("button");
        const fullName = $("addName").value.trim();
        const email = $("addEmail").value.trim();
        if (!fullName) return RH.showToast("Enter the member's name.", "error");

        button.disabled = true;
        try {
            const client = newMemberClient();
            const { data: created, error } = await client.auth.signUp({
                email,
                password: $("addPassword").value,
                options: { data: { full_name: fullName } },
            });
            if (error) throw error;
            if (!created.session) {
                // "Confirm email" is on: Supabase also answers like this for an email already in use.
                RH.showToast("Sign-up sent. The member must confirm the email. If nothing arrives, the email may already be registered.", "success");
            } else {
                await client.auth.signOut({ scope: "local" });
                RH.showToast(`Account created for ${email}.`, "success");
            }
            form.reset();
            showAddForm(false);
            await load();
        } catch (error) {
            console.error("Admin add member error:", error);
            RH.showToast(error.message || "Could not create the account.", "error");
        } finally {
            button.disabled = false;
        }
    });

    async function load() {
        const refreshButton = $("adminRefresh");
        const retryButton = $("adminRetry");
        refreshButton.disabled = true;
        retryButton.disabled = true;
        refreshButton.textContent = "Refreshing…";
        message("");
        try {
            const [users, recipes, comments] = await Promise.all([
                window.sb.rpc("admin_list_users"),
                window.sb.from("recipes").select("id,title,category,status,created_at,profiles!recipes_user_id_fkey(full_name)").order("created_at", { ascending: false }),
                window.sb.from("comments").select("id,content,created_at,recipe_id,profiles(full_name),recipes(title)").order("created_at", { ascending: false }),
            ]);
            const error = users.error || recipes.error || comments.error;
            if (error) throw error;
            data = {
                users: users.data || [],
                recipes: recipes.data || [],
                comments: comments.data || [],
            };
            $("adminContent").classList.remove("hidden");
            retryButton.classList.add("hidden");
            render();
        } catch (error) {
            console.error("Admin dashboard load error:", error);
            message(`Could not load dashboard data: ${error.message || "Please try again."}`);
            retryButton.classList.remove("hidden");
        } finally {
            refreshButton.disabled = false;
            retryButton.disabled = false;
            refreshButton.textContent = "Refresh data";
        }
    }

    document.querySelectorAll("[data-view]").forEach((button) =>
        button.addEventListener("click", () => { tab = button.dataset.view; sort = null; page = 1; render(); }));
    $("adminSearch").addEventListener("input", () => { page = 1; render(); });
    $("adminPrev").addEventListener("click", () => { page -= 1; render(); });
    $("adminNext").addEventListener("click", () => { page += 1; render(); });
    $("adminHead").addEventListener("click", (event) => {
        const button = event.target.closest("[data-sort]");
        if (!button) return;
        const column = Number(button.dataset.sort);
        sort = { column, direction: sort?.column === column ? -sort.direction : 1 };
        page = 1;
        render();
    });
    $("adminRefresh").addEventListener("click", load);
    $("adminRetry").addEventListener("click", load);

    $("adminBody").addEventListener("click", async (event) => {
        const button = event.target.closest("[data-delete]");
        if (!button) return;
        const type = button.dataset.delete;
        const id = button.dataset.id;
        const member = type === "users" && data.users.find((u) => u.id === id);
        const question = member
            ? `Delete ${member.email}? Their recipes, comments, likes and ratings are deleted too. This cannot be undone.`
            : "Delete this? It cannot be undone.";
        if (!window.confirm(question)) return;

        button.disabled = true;
        try {
            const { data: deleted, error } = member
                ? await window.sb.rpc("admin_delete_user", { target: id })
                : await window.sb.from(type).delete().eq("id", id).select("id");
            if (error) throw error;
            if (!member && (!deleted || deleted.length === 0)) {
                throw new Error("Nothing was deleted. Check your permissions and try again.");
            }
            RH.showToast("Deleted.", "success");
            await load();
        } catch (error) {
            console.error("Admin delete error:", error);
            RH.showToast(error.message || "Could not delete this item.", "error");
            button.disabled = false;
        }
    });

    // CSV copy of the current table. A leading quote stops Excel running text as a formula.
    $("adminExport").addEventListener("click", () => {
        // Members already have flat columns; recipes and comments carry nested names.
        const items = tab === "users" ? matching() : matching().map(({ profiles, recipes, ...rest }) =>
            ({ ...rest, author: profiles?.full_name, ...(tab === "comments" && { recipe: recipes?.title }) }));
        if (!items.length) return;
        const cell = (v) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
        const keys = Object.keys(items[0]).filter((k) => items.some((i) => i[k] !== undefined));
        const csv = [keys.map(cell), ...items.map((i) => keys.map((k) => cell(i[k])))].map((r) => r.join(",")).join("\r\n");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
        a.download = `${tab}.csv`;
        a.click();
        URL.revokeObjectURL(a.href);
    });

    await load();
});
