const BASE_URL = "";

// ─── SEARCH RECIPES ──────────────────────────────────
async function searchRecipes() {
    const query = document.getElementById("search-input").value.trim();
    const cuisine = document.getElementById("filter-cuisine").value;
    const meal_type = document.getElementById("filter-meal").value;
    const diet = document.getElementById("filter-diet").value;
    const max_ready_time = document.getElementById("filter-time").value;

    showLoading(true);
    hideNoResults();
    document.getElementById("recipe-grid").innerHTML = "";
    document.getElementById("results-info").classList.add("hidden");

    try {
        const params = new URLSearchParams();
        if (query) params.append("query", query);
        if (cuisine) params.append("cuisine", cuisine);
        if (meal_type) params.append("meal_type", meal_type);
        if (diet) params.append("diet", diet);
        if (max_ready_time) params.append("max_ready_time", max_ready_time);

        const res = await fetch(`${BASE_URL}/api/recipes/search?${params.toString()}`, {
            credentials: "include"
        });

        const data = await res.json();
        showLoading(false);

        if (!data.results || data.results.length === 0) {
            showNoResults();
            return;
        }

        const info = document.getElementById("results-info");
        info.textContent = `Found ${data.results.length} recipes`;
        info.classList.remove("hidden");

        renderRecipes(data.results);

    } catch (err) {
        showLoading(false);
        console.error("Search error:", err);
    }
}

// ─── RENDER RECIPE CARDS ──────────────────────────────
function renderRecipes(recipes) {
    const grid = document.getElementById("recipe-grid");
    grid.innerHTML = "";

    recipes.forEach(function(recipe) {
        var diets = "";
        if (recipe.diets && recipe.diets.length > 0) {
            diets = recipe.diets.slice(0, 2).map(function(d) {
                return '<span class="diet-tag">' + d + '</span>';
            }).join("");
        }

        var card = '<div class="recipe-card" onclick="viewRecipe(' + recipe.id + ')">';
        card += '<img src="' + (recipe.image || "https://via.placeholder.com/300x200?text=No+Image") + '" alt="' + recipe.title + '" onerror="this.src=\'https://via.placeholder.com/300x200?text=No+Image\'">';
        card += '<div class="recipe-card-body">';
        card += '<div class="recipe-card-title">' + recipe.title + '</div>';
        card += '<div class="recipe-card-meta">';
        card += '<span class="meta-tag">⏱️ ' + (recipe.readyInMinutes || "?") + ' mins</span>';
        card += '<span class="meta-tag">👥 ' + (recipe.servings || "?") + ' servings</span>';
        card += '<span class="meta-tag">❤️ ' + (recipe.aggregateLikes || 0) + '</span>';
        card += '</div>';
        card += '<div class="recipe-card-diets">' + diets + '</div>';
        card += '<button class="view-btn">View Recipe</button>';
        card += '</div></div>';

        grid.innerHTML += card;
    });
}

// ─── VIEW RECIPE ──────────────────────────────────────
function viewRecipe(id) {
    window.location.href = "/pages/recipe-detail.html?id=" + id;
}

// ─── CLEAR FILTERS ────────────────────────────────────
function clearFilters() {
    document.getElementById("search-input").value = "";
    document.getElementById("filter-cuisine").value = "";
    document.getElementById("filter-meal").value = "";
    document.getElementById("filter-diet").value = "";
    document.getElementById("filter-time").value = "";
    document.getElementById("recipe-grid").innerHTML = "";
    document.getElementById("results-info").classList.add("hidden");
    hideNoResults();
}

// ─── LOGOUT ───────────────────────────────────────────
async function logout() {
    await fetch(`${BASE_URL}/api/logout`, {
        method: "POST",
        credentials: "include"
    });
    window.location.href = "/";
}

// ─── HELPERS ──────────────────────────────────────────
function showLoading(show) {
    document.getElementById("loading").classList.toggle("hidden", !show);
}

function showNoResults() {
    document.getElementById("no-results").classList.remove("hidden");
}

function hideNoResults() {
    document.getElementById("no-results").classList.add("hidden");
}

// ─── ON PAGE LOAD ─────────────────────────────────────
document.addEventListener("DOMContentLoaded", function() {
    document.getElementById("search-input").addEventListener("keypress", function(e) {
        if (e.key === "Enter") searchRecipes();
    });
    searchRecipes();
});