/* ============================================================
   RecipeHub - Create / Edit Recipe Page Logic (create-recipe.js)
   Supports Supabase Storage image upload, dynamic ingredients & steps
   ============================================================ */

document.addEventListener("DOMContentLoaded", async () => {
    const RH = window.RecipeHub;
    const cfg = window.RECIPEHUB_CONFIG || {};
    const ok = await RH.auth.requireAuth();
    if (!ok) return;

    const editId = RH.getQueryParam("id");
    const pageTitle = document.getElementById("createPageTitle");
    const pageSubtitle = document.getElementById("createPageSubtitle");
    const form = document.getElementById("recipeForm");
    const alertBox = document.getElementById("recipeFormAlert");
    const submitBtn = document.getElementById("saveRecipeBtn");

    const titleInput = document.getElementById("recipeTitle");
    const descInput = document.getElementById("recipeDescription");
    const categorySelect = document.getElementById("recipeCategory");
    const difficultySelect = document.getElementById("recipeDifficulty");
    const prepInput = document.getElementById("recipePrepTime");
    const cookInput = document.getElementById("recipeCookTime");
    const servingsInput = document.getElementById("recipeServings");
    const statusSelect = document.getElementById("recipeStatus");
    const imageUrlInput = document.getElementById("recipeImageUrl");

    const dropzone = document.getElementById("imageDropzone");
    const fileInput = document.getElementById("recipeImageFile");
    const previewImg = document.getElementById("imagePreview");
    const dropText = document.getElementById("dropzoneText");

    const ingredientsList = document.getElementById("ingredientsBuilder");
    const addIngredientBtn = document.getElementById("addIngredientBtn");
    const stepsList = document.getElementById("stepsBuilder");
    const addStepBtn = document.getElementById("addStepBtn");

    let selectedFile = null;
    let existingRecipe = null;

    // Populate categories
    if (Array.isArray(cfg.CATEGORIES)) {
        cfg.CATEGORIES.forEach((cat) => {
            const opt = document.createElement("option");
            opt.value = cat;
            opt.textContent = cat;
            categorySelect.appendChild(opt);
        });
    }

    function showAlert(msg, type) {
        alertBox.className = `alert alert-${type || "error"}`;
        alertBox.textContent = msg;
        alertBox.classList.remove("hidden");
        alertBox.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function addIngredientRow(value) {
        const row = document.createElement("div");
        row.className = "dynamic-row";
        row.innerHTML = `
            <input type="text" class="form-control ingredient-input" placeholder="e.g., 2 cups jasmine rice" value="${RH.escapeHtml(value || "")}">
            <button type="button" class="remove-row-btn" title="Remove ingredient">✕</button>
        `;
        row.querySelector(".remove-row-btn").addEventListener("click", () => {
            if (ingredientsList.children.length > 1) row.remove();
            else row.querySelector("input").value = "";
        });
        ingredientsList.appendChild(row);
    }

    function renumberSteps() {
        Array.from(stepsList.children).forEach((row, idx) => {
            const num = row.querySelector(".step-num");
            if (num) num.textContent = String(idx + 1);
        });
    }

    function addStepRow(value) {
        const row = document.createElement("div");
        row.className = "dynamic-row";
        row.innerHTML = `
            <span class="step-num">${stepsList.children.length + 1}</span>
            <textarea class="form-control step-input" rows="2" placeholder="Describe this cooking step clearly...">${RH.escapeHtml(value || "")}</textarea>
            <button type="button" class="remove-row-btn" title="Remove step">✕</button>
        `;
        row.querySelector(".remove-row-btn").addEventListener("click", () => {
            if (stepsList.children.length > 1) {
                row.remove();
                renumberSteps();
            } else {
                row.querySelector("textarea").value = "";
            }
        });
        stepsList.appendChild(row);
    }

    addIngredientBtn.addEventListener("click", () => addIngredientRow(""));
    addStepBtn.addEventListener("click", () => addStepRow(""));

    // Image Upload Preview & Drag-and-Drop
    function handleFileSelected(file) {
        if (!file) return;
        try {
            RH.storage.validateImage(file, 5);
        } catch (err) {
            RH.showToast(err.message, "error");
            return;
        }
        selectedFile = file;
        const reader = new FileReader();
        reader.onload = (e) => {
            previewImg.src = e.target.result;
            previewImg.classList.remove("hidden");
            dropText.textContent = `Selected: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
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
        if (!selectedFile && imageUrlInput.value.trim()) {
            const safe = RH.safeUrl(imageUrlInput.value.trim());
            if (safe) {
                previewImg.src = safe;
                previewImg.classList.remove("hidden");
            }
        }
    });

    // If editing an existing recipe
    if (editId) {
        pageTitle.textContent = "Edit Recipe";
        pageSubtitle.textContent = "Update your recipe details, photo, ingredients, or instructions.";
        submitBtn.textContent = "Save Changes";

        const { data, error } = await RH.supabase
            .from("recipes")
            .select("*")
            .eq("id", editId)
            .maybeSingle();

        if (error || !data) {
            RH.renderGuardError(
                "Recipe Not Found",
                "We could not load this recipe for editing.",
                "./my-recipes.html",
                "Go to My Recipes"
            );
            return;
        }

        if (data.user_id !== RH.auth.user.id && !RH.auth.isAdmin()) {
            RH.renderGuardError(
                "Permission Denied",
                "You can only edit your own recipes.",
                "./my-recipes.html",
                "Go to My Recipes"
            );
            return;
        }

        existingRecipe = data;
        titleInput.value = data.title || "";
        descInput.value = data.description || "";
        categorySelect.value = data.category || "Main Course";
        difficultySelect.value = data.difficulty || "Easy";
        prepInput.value = data.prep_time ?? 15;
        cookInput.value = data.cook_time ?? 20;
        servingsInput.value = data.servings ?? 2;
        statusSelect.value = data.status || "published";
        if (data.image_url) {
            imageUrlInput.value = data.image_path ? "" : data.image_url;
            previewImg.src = data.image_url;
            previewImg.classList.remove("hidden");
            dropText.textContent = "Click or drop a new image to replace the current photo";
        }

        ingredientsList.innerHTML = "";
        const ings = Array.isArray(data.ingredients) ? data.ingredients : [];
        (ings.length ? ings : ["", ""]).forEach((ing) => addIngredientRow(ing));

        stepsList.innerHTML = "";
        const steps = Array.isArray(data.instructions) ? data.instructions : [];
        (steps.length ? steps : ["", ""]).forEach((st) => addStepRow(st));
    } else {
        addIngredientRow("");
        addIngredientRow("");
        addIngredientRow("");
        addStepRow("");
        addStepRow("");
    }

    // Form submit
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        alertBox.classList.add("hidden");

        const title = titleInput.value.trim();
        const description = descInput.value.trim();
        const ingredients = Array.from(document.querySelectorAll(".ingredient-input"))
            .map((el) => el.value.trim())
            .filter(Boolean);
        const instructions = Array.from(document.querySelectorAll(".step-input"))
            .map((el) => el.value.trim())
            .filter(Boolean);

        if (title.length < 3) {
            showAlert("Recipe title must be at least 3 characters.");
            return;
        }
        if (description.length < 10) {
            showAlert("Please write a short description (at least 10 characters).");
            return;
        }
        if (ingredients.length === 0) {
            showAlert("Please add at least one ingredient.");
            return;
        }
        if (instructions.length === 0) {
            showAlert("Please add at least one cooking instruction step.");
            return;
        }

        RH.setButtonLoading(submitBtn, true, existingRecipe ? "Saving..." : "Publishing...");

        try {
            let finalImageUrl = existingRecipe ? existingRecipe.image_url : null;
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
                ingredients,
                instructions,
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
                RH.showToast("Recipe updated successfully!", "success");
            } else {
                payload.user_id = RH.auth.user.id;
                const { data, error } = await RH.supabase
                    .from("recipes")
                    .insert(payload)
                    .select("id")
                    .single();
                if (error) throw error;
                targetId = data.id;
                RH.showToast("Recipe published!", "success");
            }

            setTimeout(() => {
                window.location.href = `./recipe-detail.html?id=${encodeURIComponent(targetId)}`;
            }, 600);
        } catch (err) {
            console.error("Save recipe error:", err);
            showAlert(err.message || "Could not save recipe. Please try again.");
            RH.setButtonLoading(submitBtn, false);
        }
    });
});
