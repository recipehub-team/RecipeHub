/* ============================================================
   Chom-En / RecipeHub - Create & Edit Recipe Logic (create-recipe.js)
   Mirrors every clear section of recipes.ditail.html.
   Works with live Supabase when configured, or localStorage standalone.
   ============================================================ */

(function () {
    const CUSTOM_RECIPES_KEY = "recipehub_custom_recipes_v1";

    const DEFAULT_CATEGORIES = [
        "Khmer",
        "Italian",
        "Korean",
        "Seafood",
        "Quick Meals",
        "Desserts",
        "Soups & Curries",
        "Main Course",
        "Breakfast",
        "Salads",
    ];

    const AVAILABLE_TAGS = [
        "Gluten-Free",
        "Dairy-Free",
        "Vegetarian",
        "Vegan",
        "High Protein",
        "Quick Meal",
        "Under 20 Mins",
        "One-Pot",
        "Traditional",
        "Comfort Food",
    ];

    const SAMPLE_PHOTOS = [
        { url: "./images/dish-amok.jpg", label: "Cambodian Fish Amok" },
        { url: "./images/dish-lok-lak.jpg", label: "Beef Lok Lak" },
        { url: "./images/dish-carbonara.jpg", label: "Spaghetti Carbonara" },
        { url: "./images/dish-korean-kimchi.jpg", label: "Korean Kimchi" },
        { url: "./images/dish-salmon.jpg", label: "Garlic Butter Salmon" },
        { url: "./images/dish-mango-sticky-rice.jpg", label: "Mango Sticky Rice" },
    ];

    function escapeHtml(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function safeImageUrl(raw) {
        const val = String(raw || "").trim();
        if (!val) return "";
        if (val.startsWith("./") || val.startsWith("data:image/")) return val;
        try {
            const parsed = new URL(val);
            if (parsed.protocol === "https:" || parsed.protocol === "http:") return val;
        } catch (_e) {
            return "";
        }
        return "";
    }

    function slugify(title) {
        const base = String(title || "recipe")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
            .slice(0, 48);
        return `${base || "recipe"}-${Date.now().toString(36)}`;
    }

    function formatDuration(minutes) {
        const m = Math.max(0, Number(minutes) || 0);
        if (m < 60) return `${m} mins`;
        const h = Math.floor(m / 60);
        const rem = m % 60;
        return rem ? `${h} hr ${rem} min` : `${h} hr`;
    }

    function difficultyBadgeClass(diff) {
        const d = String(diff || "").toLowerCase();
        if (d === "easy") return "badge-green";
        if (d === "hard") return "badge-red";
        return "badge-gold";
    }

    function readCustomRecipes() {
        try {
            const raw = localStorage.getItem(CUSTOM_RECIPES_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (_e) {
            return [];
        }
    }

    function writeCustomRecipes(list) {
        localStorage.setItem(CUSTOM_RECIPES_KEY, JSON.stringify(list));
    }

    function showToast(message, type = "info") {
        let host = document.getElementById("toastContainer");
        if (!host) {
            host = document.createElement("div");
            host.id = "toastContainer";
            host.className = "toast-container";
            document.body.appendChild(host);
        }
        const el = document.createElement("div");
        el.className = `toast ${type}`;
        el.textContent = message;
        host.appendChild(el);
        setTimeout(() => {
            el.style.opacity = "0";
            el.style.transform = "translateY(8px)";
            setTimeout(() => el.remove(), 220);
        }, 2800);
    }

    function initMobileNav() {
        const menuToggle = document.getElementById("menuToggle");
        const navLinks = document.getElementById("navLinks");
        const navAuthSlot = document.getElementById("navAuthSlot");
        const mobileAuthSlot = document.getElementById("mobileAuthSlot");

        if (!menuToggle || !navLinks || menuToggle.dataset.hamburgerReady) return;
        menuToggle.dataset.hamburgerReady = "true";

        if (navAuthSlot && mobileAuthSlot) {
            mobileAuthSlot.innerHTML = navAuthSlot.innerHTML;
        }

        function setMenuOpen(isOpen) {
            navLinks.classList.toggle("show", isOpen);
            menuToggle.classList.toggle("is-open", isOpen);
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        }

        menuToggle.addEventListener("click", (event) => {
            event.stopPropagation();
            setMenuOpen(!navLinks.classList.contains("show"));
        });

        document.addEventListener("click", (event) => {
            if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) {
                setMenuOpen(false);
            }
        });
    }

    document.addEventListener("DOMContentLoaded", async () => {
        initMobileNav();

        if (!document.getElementById("recipeForm")) return;

        const RH = window.RecipeHub;
        const cfg = window.RECIPEHUB_CONFIG || {};
        const useSupabase = Boolean(RH && typeof RH.isConfigured === "function" && RH.isConfigured());
        let currentLocalUser = null;

        if (useSupabase) {
            const ok = await RH.auth.requireAuth();
            if (!ok) return;
        } else {
            try {
                const raw = localStorage.getItem("recipehub_user");
                currentLocalUser = raw ? JSON.parse(raw) : null;
            } catch (_e) {
                currentLocalUser = null;
            }

            if (!currentLocalUser || !currentLocalUser.loggedIn) {
                const guardContainer = document.getElementById("guardContainer");
                if (guardContainer) {
                    const returnPage = window.location.pathname.split("/").pop() || "create-recipe.html";
                    const nextParam = encodeURIComponent(returnPage);
                    guardContainer.innerHTML = `
                        <div class="card" style="max-width:540px;margin:32px auto;padding:40px 28px;text-align:center;">
                            <div style="margin-bottom:14px;color:var(--green);" aria-hidden="true"><svg class="ui-icon ui-icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg></div>
                            <h2 style="font-size:22px;color:var(--dark-green);margin-bottom:10px;">Please log in to your account</h2>
                            <p style="font-size:14px;color:var(--text-soft);line-height:1.6;margin-bottom:24px;">
                                Only members with an account can share recipes. Please log in or create a free account to continue.
                            </p>
                            <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
                                <a href="./login.html?next=${nextParam}" class="btn btn-primary">Log in</a>
                                <a href="./register.html?next=${nextParam}" class="btn btn-outline">Register</a>
                            </div>
                        </div>
                    `;
                }
                return;
            }
        }

        const params = new URLSearchParams(window.location.search);
        const editId = params.get("id");

        const pageTitle = document.getElementById("createPageTitle");
        const pageSubtitle = document.getElementById("createPageSubtitle");
        const breadcrumbCurrent = document.getElementById("createBreadcrumbCurrent");
        const form = document.getElementById("recipeForm");
        const alertBox = document.getElementById("recipeFormAlert");
        const submitBtn = document.getElementById("saveRecipeBtn");
        const resetBtn = document.getElementById("resetFormBtn");

        const titleInput = document.getElementById("recipeTitle");
        const descInput = document.getElementById("recipeDescription");
        const categorySelect = document.getElementById("recipeCategory");
        const difficultySelect = document.getElementById("recipeDifficulty");
        const prepInput = document.getElementById("recipePrepTime");
        const cookInput = document.getElementById("recipeCookTime");
        const servingsInput = document.getElementById("recipeServings");
        const statusSelect = document.getElementById("recipeStatus");
        const imageUrlInput = document.getElementById("recipeImageUrl");

        const authorNameInput = document.getElementById("authorName");
        const authorCuisineInput = document.getElementById("authorCuisine");
        const authorNoteInput = document.getElementById("authorNote");

        const nutCaloriesInput = document.getElementById("nutCalories");
        const nutProteinInput = document.getElementById("nutProtein");
        const nutCarbsInput = document.getElementById("nutCarbs");
        const nutFatInput = document.getElementById("nutFat");

        const serveWithInput = document.getElementById("recipeServeWith");
        const storageInput = document.getElementById("recipeStorage");

        const dropzone = document.getElementById("imageDropzone");
        const fileInput = document.getElementById("recipeImageFile");
        const previewImg = document.getElementById("imagePreview");
        const dropText = document.getElementById("dropzoneText");
        const samplePhotoGrid = document.getElementById("samplePhotoGrid");
        const tagSelector = document.getElementById("recipeTagSelector");

        const ingredientsList = document.getElementById("ingredientsBuilder");
        const addIngredientBtn = document.getElementById("addIngredientBtn");
        const stepsList = document.getElementById("stepsBuilder");
        const addStepBtn = document.getElementById("addStepBtn");
        const tipsList = document.getElementById("tipsBuilder");
        const addTipBtn = document.getElementById("addTipBtn");

        const totalTimePreview = document.getElementById("totalTimePreview");
        const ingredientCountLabel = document.getElementById("ingredientCountLabel");
        const stepCountLabel = document.getElementById("stepCountLabel");

        const previewCardImg = document.getElementById("previewCardImg");
        const previewCategoryBadge = document.getElementById("previewCategoryBadge");
        const previewDifficultyBadge = document.getElementById("previewDifficultyBadge");
        const previewTitle = document.getElementById("previewTitle");
        const previewDesc = document.getElementById("previewDesc");
        const previewTotalTime = document.getElementById("previewTotalTime");
        const previewServings = document.getElementById("previewServings");
        const previewIngCount = document.getElementById("previewIngCount");
        const previewStepCount = document.getElementById("previewStepCount");
        const checklist = document.getElementById("readinessChecklist");

        let selectedFile = null;
        let selectedDataUrl = "";
        let selectedSampleUrl = SAMPLE_PHOTOS[0].url;
        let selectedTags = new Set();
        let existingRecipe = null;

        // Populate categories
        const categories = Array.isArray(cfg.CATEGORIES) && cfg.CATEGORIES.length
            ? cfg.CATEGORIES
            : DEFAULT_CATEGORIES;
        categorySelect.innerHTML = categories
            .map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`)
            .join("");

        // Populate dietary/style tag chips
        tagSelector.innerHTML = AVAILABLE_TAGS.map(
            (tag) => `<button type="button" class="tag-chip-btn" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`
        ).join("");
        tagSelector.querySelectorAll("[data-tag]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const tag = btn.dataset.tag;
                if (selectedTags.has(tag)) selectedTags.delete(tag);
                else selectedTags.add(tag);
                btn.classList.toggle("active", selectedTags.has(tag));
            });
        });

        // Populate sample photo picker
        samplePhotoGrid.innerHTML = SAMPLE_PHOTOS.map(
            (photo, idx) => `
                <button type="button" class="sample-photo-btn ${idx === 0 ? "active" : ""}" data-sample-url="${escapeHtml(photo.url)}" title="Use ${escapeHtml(photo.label)} photo" aria-label="Use ${escapeHtml(photo.label)} photo">
                    <img src="${escapeHtml(photo.url)}" alt="${escapeHtml(photo.label)}">
                </button>`
        ).join("");

        function highlightSamplePhoto(activeUrl) {
            samplePhotoGrid.querySelectorAll("[data-sample-url]").forEach((btn) => {
                btn.classList.toggle("active", btn.dataset.sampleUrl === activeUrl);
            });
        }

        samplePhotoGrid.querySelectorAll("[data-sample-url]").forEach((btn) => {
            btn.addEventListener("click", () => {
                selectedFile = null;
                selectedDataUrl = "";
                imageUrlInput.value = "";
                selectedSampleUrl = btn.dataset.sampleUrl;
                highlightSamplePhoto(selectedSampleUrl);
                previewImg.src = selectedSampleUrl;
                previewImg.classList.remove("hidden");
                dropText.textContent = "Using selected sample photo (click to upload your own)";
                updateLivePreview();
            });
        });

        function showAlert(msg, type = "error") {
            alertBox.className = `alert alert-${type}`;
            alertBox.textContent = msg;
            alertBox.classList.remove("hidden");
            alertBox.scrollIntoView({ behavior: "smooth", block: "center" });
        }

        function getActiveImageUrl() {
            if (selectedDataUrl) return selectedDataUrl;
            const pasted = safeImageUrl(imageUrlInput.value);
            if (pasted) return pasted;
            return selectedSampleUrl || SAMPLE_PHOTOS[0].url;
        }

        function collectIngredients() {
            return Array.from(ingredientsList.querySelectorAll(".ingredient-builder-row"))
                .map((row) => {
                    const qtyRaw = row.querySelector(".ing-qty-input").value.trim();
                    const qty = qtyRaw ? parseFloat(qtyRaw) || 0 : 0;
                    const unit = row.querySelector(".ing-unit-input").value.trim();
                    const item = row.querySelector(".ing-name-input").value.trim();
                    const note = row.querySelector(".ing-note-input").value.trim();
                    return { qty, unit, item, note };
                })
                .filter((ing) => ing.item !== "");
        }

        function collectSteps() {
            return Array.from(stepsList.querySelectorAll(".step-builder-row"))
                .map((row, idx) => ({
                    title: row.querySelector(".step-title-input").value.trim() || `Step ${idx + 1}`,
                    meta: row.querySelector(".step-meta-input").value.trim(),
                    text: row.querySelector(".step-desc-input").value.trim(),
                }))
                .filter((st) => st.text !== "");
        }

        function collectTips() {
            return Array.from(tipsList.querySelectorAll(".tip-input"))
                .map((el) => el.value.trim())
                .filter(Boolean);
        }

        function updateLivePreview() {
            const title = titleInput.value.trim() || "Your Recipe Title";
            const desc =
                descInput.value.trim() ||
                "Add a short description so cooks know what makes your dish delicious.";
            const category = categorySelect.value || "Khmer";
            const difficulty = difficultySelect.value || "Medium";
            const prep = Math.max(0, parseInt(prepInput.value, 10) || 0);
            const cook = Math.max(0, parseInt(cookInput.value, 10) || 0);
            const total = prep + cook;
            const servings = Math.min(24, Math.max(1, parseInt(servingsInput.value, 10) || 1));
            const servingText = `${servings} serving${servings === 1 ? "" : "s"}`;

            const ingCount = collectIngredients().length;
            const stepCount = collectSteps().length;

            totalTimePreview.innerHTML = `<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg> Total Time: ${escapeHtml(formatDuration(total))} · ${escapeHtml(servingText)}`;
            ingredientCountLabel.textContent = String(ingCount);
            stepCountLabel.textContent = String(stepCount);

            previewCardImg.src = getActiveImageUrl();
            previewCategoryBadge.textContent = category;
            previewDifficultyBadge.textContent = difficulty;
            previewDifficultyBadge.className = `badge ${difficultyBadgeClass(difficulty)}`;
            previewTitle.textContent = title;
            previewDesc.textContent = desc;
            previewTotalTime.textContent = formatDuration(total);
            previewServings.textContent = servingText;
            previewIngCount.textContent = `${ingCount} item${ingCount === 1 ? "" : "s"}`;
            previewStepCount.textContent = `${stepCount} step${stepCount === 1 ? "" : "s"}`;

            const checks = {
                title: titleInput.value.trim().length >= 3,
                desc: descInput.value.trim().length >= 10,
                photo: Boolean(getActiveImageUrl()),
                ingredients: ingCount > 0,
                steps: stepCount > 0,
            };
            Object.entries(checks).forEach(([key, ok]) => {
                const li = checklist.querySelector(`[data-check="${key}"]`);
                if (li) li.classList.toggle("done", ok);
            });
        }

        function addIngredientRow(data = {}) {
            const row = document.createElement("div");
            row.className = "ingredient-builder-row";
            row.innerHTML = `
                <input type="number" step="0.25" min="0" class="form-control ing-qty-input" placeholder="Qty" aria-label="Quantity" value="${data.qty ? escapeHtml(data.qty) : ""}">
                <input type="text" class="form-control ing-unit-input" placeholder="Unit (g, cup)" aria-label="Unit" value="${escapeHtml(data.unit || "")}">
                <input type="text" class="form-control ing-name-input" placeholder="Ingredient name (e.g., white fish fillets)" aria-label="Ingredient name" value="${escapeHtml(data.item || "")}">
                <input type="text" class="form-control ing-note-input" placeholder="Note (e.g., cubed)" aria-label="Ingredient note" value="${escapeHtml(data.note || "")}">
                <button type="button" class="remove-row-btn" title="Remove ingredient" aria-label="Remove ingredient">✕</button>
            `;
            row.querySelectorAll("input").forEach((inp) => inp.addEventListener("input", updateLivePreview));
            row.querySelector(".remove-row-btn").addEventListener("click", () => {
                if (ingredientsList.children.length > 1) {
                    row.remove();
                } else {
                    row.querySelectorAll("input").forEach((i) => (i.value = ""));
                }
                updateLivePreview();
            });
            ingredientsList.appendChild(row);
        }

        function renumberSteps() {
            Array.from(stepsList.children).forEach((row, idx) => {
                const num = row.querySelector(".step-num");
                if (num) num.textContent = String(idx + 1);
            });
        }

        function addStepRow(data = {}) {
            const row = document.createElement("div");
            row.className = "step-builder-row";
            row.innerHTML = `
                <span class="step-num">${stepsList.children.length + 1}</span>
                <div class="step-builder-fields">
                    <div class="step-builder-top">
                        <input type="text" class="form-control step-title-input" placeholder="Step title (e.g., Prepare the Curry Base)" aria-label="Step title" value="${escapeHtml(data.title || "")}">
                        <input type="text" class="form-control step-meta-input" placeholder="Time / tip (e.g., 5 mins · Low heat)" aria-label="Step timing or tip" value="${escapeHtml(data.meta || "")}">
                    </div>
                    <textarea class="form-control step-desc-input" rows="2" placeholder="Describe this cooking step clearly..." aria-label="Step instruction">${escapeHtml(data.text || "")}</textarea>
                </div>
                <button type="button" class="remove-row-btn" title="Remove step" aria-label="Remove step">✕</button>
            `;
            row.querySelectorAll("input, textarea").forEach((inp) => inp.addEventListener("input", updateLivePreview));
            row.querySelector(".remove-row-btn").addEventListener("click", () => {
                if (stepsList.children.length > 1) {
                    row.remove();
                    renumberSteps();
                } else {
                    row.querySelectorAll("input, textarea").forEach((i) => (i.value = ""));
                }
                updateLivePreview();
            });
            stepsList.appendChild(row);
        }

        function addTipRow(value = "") {
            const row = document.createElement("div");
            row.className = "dynamic-row";
            row.innerHTML = `
                <input type="text" class="form-control tip-input" placeholder="e.g., Use firm white fish so pieces hold their shape while steaming." value="${escapeHtml(value)}">
                <button type="button" class="remove-row-btn" title="Remove tip" aria-label="Remove tip">✕</button>
            `;
            row.querySelector(".remove-row-btn").addEventListener("click", () => {
                if (tipsList.children.length > 1) row.remove();
                else row.querySelector("input").value = "";
            });
            tipsList.appendChild(row);
        }

        addIngredientBtn.addEventListener("click", () => addIngredientRow());
        addStepBtn.addEventListener("click", () => addStepRow());
        addTipBtn.addEventListener("click", () => addTipRow());

        // Bind live preview inputs
        [titleInput, descInput, categorySelect, difficultySelect, prepInput, cookInput, servingsInput].forEach((el) => {
            el.addEventListener("input", updateLivePreview);
            el.addEventListener("change", updateLivePreview);
        });

        // Photo Upload & Drag-and-Drop
        function handleFileSelected(file) {
            if (!file) return;
            const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
            if (!allowed.includes(file.type)) {
                showToast("Please upload a JPEG, PNG, WebP, or GIF image.", "error");
                return;
            }
            if (file.size > 5 * 1024 * 1024) {
                showToast("Image must be 5 MB or smaller.", "error");
                return;
            }

            selectedFile = file;
            selectedSampleUrl = "";
            highlightSamplePhoto("");

            const reader = new FileReader();
            reader.onload = (e) => {
                selectedDataUrl = e.target.result;
                previewImg.src = selectedDataUrl;
                previewImg.classList.remove("hidden");
                dropText.textContent = `Selected: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
                updateLivePreview();
            };
            reader.readAsDataURL(file);
        }

        dropzone.addEventListener("click", () => fileInput.click());
        fileInput.addEventListener("change", (e) => handleFileSelected(e.target.files[0]));
        dropzone.addEventListener("dragover", (e) => {
            e.preventDefault();
            dropzone.classList.add("dragover");
        });
        dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
        dropzone.addEventListener("drop", (e) => {
            e.preventDefault();
            dropzone.classList.remove("dragover");
            handleFileSelected(e.dataTransfer.files[0]);
        });

        imageUrlInput.addEventListener("input", () => {
            const safe = safeImageUrl(imageUrlInput.value);
            if (safe) {
                selectedFile = null;
                selectedDataUrl = "";
                selectedSampleUrl = "";
                highlightSamplePhoto("");
                previewImg.src = safe;
                previewImg.classList.remove("hidden");
                dropText.textContent = "Using pasted image URL (click to upload a file instead)";
                updateLivePreview();
            }
        });

        function setDefaultRows() {
            ingredientsList.innerHTML = "";
            stepsList.innerHTML = "";
            tipsList.innerHTML = "";
            addIngredientRow();
            addIngredientRow();
            addIngredientRow();
            addStepRow();
            addStepRow();
            addTipRow();
        }

        function hydrateTags(tags) {
            selectedTags = new Set(Array.isArray(tags) ? tags : []);
            tagSelector.querySelectorAll("[data-tag]").forEach((btn) => {
                btn.classList.toggle("active", selectedTags.has(btn.dataset.tag));
            });
        }

        function populateFormFromRecipe(data) {
            titleInput.value = data.title || "";
            descInput.value = data.description || "";
            categorySelect.value = data.category || categories[0];
            difficultySelect.value = data.difficulty || "Medium";
            prepInput.value = data.prep_time ?? 15;
            cookInput.value = data.cook_time ?? 25;
            servingsInput.value = data.servings ?? 4;
            statusSelect.value = data.status || "published";

            hydrateTags(data.tags);

            if (data.author) {
                authorNameInput.value = data.author.name || "";
                authorCuisineInput.value = data.author.cuisine || "";
                authorNoteInput.value = data.author.note || "";
            }
            if (data.nutrition) {
                nutCaloriesInput.value = data.nutrition.calories === "—" ? "" : data.nutrition.calories || "";
                nutProteinInput.value = data.nutrition.protein === "—" ? "" : data.nutrition.protein || "";
                nutCarbsInput.value = data.nutrition.carbs === "—" ? "" : data.nutrition.carbs || "";
                nutFatInput.value = data.nutrition.fat === "—" ? "" : data.nutrition.fat || "";
            }
            serveWithInput.value = data.serveWith || "";
            storageInput.value = data.storage || "";

            if (data.image_url) {
                const isSample = SAMPLE_PHOTOS.some((p) => p.url === data.image_url);
                if (isSample) {
                    selectedSampleUrl = data.image_url;
                    highlightSamplePhoto(selectedSampleUrl);
                } else if (data.image_url.startsWith("data:image/")) {
                    selectedDataUrl = data.image_url;
                    selectedSampleUrl = "";
                    highlightSamplePhoto("");
                } else {
                    imageUrlInput.value = data.image_url;
                    selectedSampleUrl = "";
                    highlightSamplePhoto("");
                }
                previewImg.src = data.image_url;
                previewImg.classList.remove("hidden");
                dropText.textContent = "Click or drop a new image to replace the current photo";
            }

            ingredientsList.innerHTML = "";
            const ings = Array.isArray(data.ingredients) ? data.ingredients : [];
            if (ings.length) {
                ings.forEach((ing) => {
                    if (typeof ing === "string") addIngredientRow({ item: ing });
                    else addIngredientRow(ing);
                });
            } else {
                addIngredientRow();
            }

            stepsList.innerHTML = "";
            const steps = Array.isArray(data.steps)
                ? data.steps
                : Array.isArray(data.instructions)
                    ? data.instructions
                    : [];
            if (steps.length) {
                steps.forEach((st) => {
                    const parts = typeof st === "string" && st.match(/^([^:]{1,80}): ([\s\S]*)$/);
                    if (parts) addStepRow({ title: parts[1], text: parts[2] });
                    else if (typeof st === "string") addStepRow({ text: st });
                    else addStepRow(st);
                });
            } else {
                addStepRow();
            }

            tipsList.innerHTML = "";
            const tips = Array.isArray(data.tips) ? data.tips : [];
            if (tips.length) tips.forEach((t) => addTipRow(t));
            else addTipRow();

            updateLivePreview();
        }

        // Load existing recipe if editing
        if (editId && useSupabase) {
            pageTitle.textContent = "Edit Recipe";
            pageSubtitle.textContent = "Update your recipe details, photo, ingredients, or instructions.";
            breadcrumbCurrent.textContent = "Edit Recipe";
            submitBtn.textContent = "Save Changes →";

            const { data, error } = await RH.supabase
                .from("recipes")
                .select("*")
                .eq("id", editId)
                .maybeSingle();

            if (error || !data) {
                showAlert("Recipe not found for editing.");
                setDefaultRows();
            } else if (data.user_id !== RH.auth.user.id && !RH.auth.isAdmin()) {
                showAlert("You can only edit your own recipes.");
                setDefaultRows();
            } else {
                existingRecipe = data;
                populateFormFromRecipe(data);
            }
        } else if (editId && !useSupabase) {
            const match = readCustomRecipes().find((r) => r.id === editId);
            if (match) {
                existingRecipe = match;
                pageTitle.textContent = "Edit Recipe";
                pageSubtitle.textContent = "Update your recipe details — changes appear immediately on Recipe Details.";
                breadcrumbCurrent.textContent = "Edit Recipe";
                submitBtn.textContent = "Save & View Recipe →";
                populateFormFromRecipe(match);
            } else {
                setDefaultRows();
                previewImg.src = selectedSampleUrl;
                previewImg.classList.remove("hidden");
                dropText.textContent = "Default sample photo selected (click to upload your own)";
                updateLivePreview();
            }
        } else {
            setDefaultRows();
            previewImg.src = selectedSampleUrl;
            previewImg.classList.remove("hidden");
            dropText.textContent = "Default sample photo selected (click to upload your own)";
            updateLivePreview();
        }

        // Reset button
        resetBtn.addEventListener("click", () => {
            form.reset();
            selectedFile = null;
            selectedDataUrl = "";
            selectedSampleUrl = SAMPLE_PHOTOS[0].url;
            hydrateTags([]);
            highlightSamplePhoto(selectedSampleUrl);
            previewImg.src = selectedSampleUrl;
            previewImg.classList.remove("hidden");
            dropText.textContent = "Default sample photo selected (click to upload your own)";
            alertBox.classList.add("hidden");
            setDefaultRows();
            updateLivePreview();
            showToast("Form cleared.", "info");
        });

        // Submit handler
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            alertBox.classList.add("hidden");

            const title = titleInput.value.trim();
            const description = descInput.value.trim();
            const ingredients = collectIngredients();
            const steps = collectSteps();
            const tips = collectTips();

            if (title.length < 3) {
                showAlert("Recipe title must be at least 3 characters.");
                titleInput.focus();
                return;
            }
            if (description.length < 10) {
                showAlert("Please write a short description (at least 10 characters).");
                descInput.focus();
                return;
            }
            if (ingredients.length === 0) {
                showAlert("Please add at least one ingredient.");
                return;
            }
            if (steps.length === 0) {
                showAlert("Please add at least one cooking instruction step.");
                return;
            }

            if (useSupabase) {
                RH.setButtonLoading(submitBtn, true, existingRecipe ? "Saving..." : "Publishing...");
                try {
                    let finalImageUrl = existingRecipe ? existingRecipe.image_url : getActiveImageUrl();
                    let finalImagePath = existingRecipe ? existingRecipe.image_path : null;

                    if (selectedFile) {
                        const uploaded = await RH.storage.uploadRecipeImage(RH.auth.user.id, selectedFile);
                        if (existingRecipe && existingRecipe.image_path) {
                            await RH.storage.removeFile(
                                (cfg.STORAGE_BUCKETS && cfg.STORAGE_BUCKETS.RECIPES) || "recipe-images",
                                existingRecipe.image_path
                            );
                        }
                        finalImageUrl = uploaded.url;
                        finalImagePath = uploaded.path;
                    } else if (imageUrlInput.value.trim()) {
                        const safe = RH.safeUrl(imageUrlInput.value.trim());
                        if (!safe) throw new Error("Please enter a valid http(s) image URL.");
                        finalImageUrl = safe;
                        finalImagePath = null;
                    }

                    const payload = {
                        title,
                        description,
                        category: categorySelect.value,
                        difficulty: difficultySelect.value,
                        prep_time: Math.max(0, parseInt(prepInput.value, 10) || 0),
                        cook_time: Math.max(0, parseInt(cookInput.value, 10) || 0),
                        servings: Math.max(1, parseInt(servingsInput.value, 10) || 1),
                        status: statusSelect.value,
                        ingredients: ingredients.map((ing) =>
                            [ing.qty || "", ing.unit, ing.item, ing.note ? `(${ing.note})` : ""]
                                .filter(Boolean)
                                .join(" ")
                        ),
                        instructions: steps.map((s) => `${s.title}: ${s.text}`),
                        image_url: finalImageUrl,
                        image_path: finalImagePath,
                    };

                    let targetId;
                    if (existingRecipe) {
                        const { data, error } = await RH.supabase
                            .from("recipes")
                            .update(payload)
                            .eq("id", existingRecipe.id)
                            .select("id")
                            .single();
                        if (error) throw error;
                        targetId = data.id;
                    } else {
                        payload.user_id = RH.auth.user.id;
                        const { data, error } = await RH.supabase
                            .from("recipes")
                            .insert(payload)
                            .select("id")
                            .single();
                        if (error) throw error;
                        targetId = data.id;
                    }

                    RH.showToast("Recipe saved successfully!", "success");
                    setTimeout(() => {
                        window.location.href = `./recipes.ditail.html?id=${encodeURIComponent(targetId)}`;
                    }, 500);
                } catch (err) {
                    console.error("Save recipe error:", err);
                    showAlert(err.message || "Could not save recipe. Please try again.");
                    RH.setButtonLoading(submitBtn, false);
                }
                return;
            }

            // Standalone mode: save to localStorage and open directly in recipes.ditail.html
            const today = new Date().toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
            });

            const recipeId = existingRecipe ? existingRecipe.id : slugify(title);
            const record = {
                id: recipeId,
                title,
                category: categorySelect.value || "Khmer",
                difficulty: difficultySelect.value || "Medium",
                status: statusSelect.value || "published",
                is_featured: false,
                isCustom: true,
                ownerEmail:
                    (existingRecipe && existingRecipe.ownerEmail) ||
                    (currentLocalUser && currentLocalUser.email) ||
                    "",
                prep_time: Math.max(0, parseInt(prepInput.value, 10) || 0),
                cook_time: Math.max(0, parseInt(cookInput.value, 10) || 0),
                servings: Math.min(24, Math.max(1, parseInt(servingsInput.value, 10) || 1)),
                likes: existingRecipe ? existingRecipe.likes || 0 : 0,
                image_url: getActiveImageUrl(),
                image_alt: title,
                description,
                tags: Array.from(selectedTags),
                nutrition: {
                    calories: nutCaloriesInput.value.trim() || "—",
                    protein: nutProteinInput.value.trim() || "—",
                    carbs: nutCarbsInput.value.trim() || "—",
                    fat: nutFatInput.value.trim() || "—",
                },
                author: {
                    name:
                        authorNameInput.value.trim() ||
                        (currentLocalUser && currentLocalUser.name) ||
                        "Home Cook",
                    avatar:
                        (currentLocalUser &&
                            currentLocalUser.avatar &&
                            currentLocalUser.avatar !== "./images/default-avatar.jpg" &&
                            currentLocalUser.avatar) ||
                        "./images/profile.png",
                    cuisine: authorCuisineInput.value.trim() || `${categorySelect.value} Kitchen`,
                    date: existingRecipe && existingRecipe.author ? existingRecipe.author.date : today,
                    note:
                        authorNoteInput.value.trim() ||
                        "Freshly shared from my home kitchen on Chom-En!",
                },
                ingredients,
                steps,
                tips: tips.length
                    ? tips
                    : ["Taste and adjust seasoning right before serving for the best flavor."],
                serveWith:
                    serveWithInput.value.trim() ||
                    "Serve warm with your favorite side dish or fresh herbs.",
                storage:
                    storageInput.value.trim() ||
                    "Store leftovers in an airtight container in the refrigerator for up to 2 days.",
                comments: existingRecipe && Array.isArray(existingRecipe.comments) ? existingRecipe.comments : [],
            };

            try {
                const list = readCustomRecipes();
                const idx = list.findIndex((r) => r.id === recipeId);
                if (idx >= 0) list[idx] = record;
                else list.unshift(record);
                writeCustomRecipes(list);
            } catch (_err) {
                showAlert(
                    "Your uploaded photo is too large to save in browser storage. Please choose a smaller photo, paste an image URL, or pick a sample photo."
                );
                return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = existingRecipe ? "Saving..." : "Publishing...";
            showToast(
                existingRecipe
                    ? "Recipe updated in My Recipes!"
                    : "Recipe saved to My Recipes!",
                "success"
            );
            setTimeout(() => {
                window.location.href = "./my_recipe.html";
            }, 450);
        });
    });
})();
