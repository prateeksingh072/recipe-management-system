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

    }