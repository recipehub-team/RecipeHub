// Admin dashboard. The database decides who is admin; this file only displays data.
document.addEventListener("DOMContentLoaded", async () => {
    const RH = window.RecipeHub;
    const $ = (id) => document.getElementById(id);
    const esc = RH.escapeHtml;
    const message = (text) => {
        $("adminMessage").textContent = text;
        $("adminMessage").classList.toggle("hidden", !text);
    };

    if (!RH.isConfigured()) return message("Database is not connected.");
    if (!(await RH.auth.requireAuth())) return;
    RH.renderNavbarAuth();
    if (!RH.auth.isAdmin()) return message("This page is for admins only.");

    let data = { users: [], recipes: [], comments: [] };
    let tab = "users";

    const date = (v) => (v ? RH.formatDate(v) : "—");
    const link = (id, title) => `<a href="./recipes.ditail.html?id=${esc(id)}">${esc(title)}</a>`;
    const remove = (type, id) => `<button type="button" class="btn btn-danger-outline btn-sm" data-delete="${type}" data-id="${esc(id)}">Delete</button>`;

    const views = {
        users: {
            head: ["Name", "Email", "Username", "Bio", "Cuisine", "Role", "Joined", "Last login", "Recipes", "Comments", "Likes", "Ratings", ""],
            row: (u) => [esc(u.full_name || "—"), esc(u.email), esc(u.username || "—"), esc(u.bio || "—"), esc(u.favorite_cuisine || "—"),
                esc(u.role), date(u.joined), date(u.last_login), u.recipes, u.comments, u.likes, u.ratings,
                u.role === "admin" ? "" : remove("users", u.id)],
            text: (u) => [u.full_name, u.email, u.username, u.role],
        },
        recipes: {
            head: ["Title", "Author", "Category", "Status", "Created", ""],
            row: (r) => [link(r.id, r.title), esc(r.profiles?.full_name || "—"), esc(r.category || "—"), esc(r.status), date(r.created_at), remove("recipes", r.id)],
            text: (r) => [r.title, r.profiles?.full_name, r.category, r.status],
        },
        comments: {
            head: ["Comment", "By", "Recipe", "Date", ""],
            row: (c) => [esc(c.content), esc(c.profiles?.full_name || "—"), link(c.recipe_id, c.recipes?.title || "—"), date(c.created_at), remove("comments", c.id)],
            text: (c) => [c.content, c.profiles?.full_name, c.recipes?.title],
        },
    };

    function matching() {
        const term = $("adminSearch").value.trim().toLowerCase();
        return data[tab].filter((item) => views[tab].text(item).join(" ").toLowerCase().includes(term));
    }

    function render() {
        const view = views[tab];
        const items = matching();
        $("adminHead").innerHTML = `<tr>${view.head.map((h) => `<th>${h}</th>`).join("")}</tr>`;
        $("adminBody").innerHTML = items.length
            ? items.map((i) => `<tr>${view.row(i).map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")
            : `<tr><td colspan="${view.head.length}">Nothing found.</td></tr>`;
        document.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === tab));
        $("statUsers").textContent = data.users.length;
        $("statRecipes").textContent = data.recipes.length;
        $("statComments").textContent = data.comments.length;
    }

    async function load() {
        const [users, recipes, comments] = await Promise.all([
            window.sb.rpc("admin_list_users"),
            window.sb.from("recipes").select("id,title,category,status,created_at,profiles!recipes_user_id_fkey(full_name)").order("created_at", { ascending: false }),
            window.sb.from("comments").select("id,content,created_at,recipe_id,profiles(full_name),recipes(title)").order("created_at", { ascending: false }),
        ]);
        const error = users.error || recipes.error || comments.error;
        if (error) return message(error.message);
        data = { users: users.data, recipes: recipes.data, comments: comments.data };
        $("adminContent").classList.remove("hidden");
        render();
    }

    document.querySelectorAll("[data-view]").forEach((button) =>
        button.addEventListener("click", () => { tab = button.dataset.view; render(); }));
    $("adminSearch").addEventListener("input", render);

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
        const { data: deleted, error } = member
            ? await window.sb.rpc("admin_delete_user", { target: id })
            : await window.sb.from(type).delete().eq("id", id).select("id");
        if (error || (!member && !deleted.length)) {
            button.disabled = false;
            return RH.showToast(error?.message || "Nothing was deleted.", "error");
        }
        RH.showToast("Deleted.", "success");
        await load();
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
