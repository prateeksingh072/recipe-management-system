const BASE_URL = "";
let selectedRating = 0;
let currentRecipeId = null;

// ─── ON PAGE LOAD ─────────────────────────────────────
document.addEventListener("DOMContentLoaded", function() {
    const params = new URLSearchParams(window.location.search);
    currentRecipeId = params.get("id");

    if (!currentRecipeId) {
        window.location.href = "/pages/search.html";
        return;
    }

    loadRecipe(currentRecipeId);
    loadReviews(currentRecipeId);
});

// ─── LOAD RECIPE ──────────────────────────────────────
async function loadRecipe(id) {
    try {
        const res = await fetch(`${BASE_URL}/api/recipes/${id}`, {
            credentials: "include"
        });

        if (!res.ok) {
            throw new Error("Recipe not found");
        }

        const recipe = await res.json();
        renderRecipe(recipe);
        loadNutrition(id);

    } catch (err) {
        console.error("Error loading recipe:", err);
    }
}

// ─── RENDER RECIPE ────────────────────────────────────
function renderRecipe(recipe) {
    document.getElementById("loading").classList.add("hidden");
    document.getElementById("recipe-detail").classList.remove("hidden");

    // Hero section
    document.getElementById("recipe-image").src = recipe.image || "";
    document.getElementById("recipe-title").textContent = recipe.title || "";
    document.getElementById("recipe-time").textContent = "⏱️ " + (recipe.readyInMinutes || "?") + " mins";
    document.getElementById("recipe-servings").textContent = "👥 " + (recipe.servings || "?") + " servings";
    document.getElementById("recipe-likes").textContent = "❤️ " + (recipe.aggregateLikes || 0) + " likes";
    document.getElementById("recipe-cuisine").textContent = "🌍 " + (recipe.cuisines && recipe.cuisines.length > 0 ? recipe.cuisines.join(", ") : "International");

    // Diet tags
    var dietsHtml = "";
    if (recipe.diets && recipe.diets.length > 0) {
        recipe.diets.forEach(function(d) {
            dietsHtml += '<span class="diet-tag">' + d + '</span>';
        });
    }
    document.getElementById("recipe-diets").innerHTML = dietsHtml;

    // Summary - strip HTML tags
    var summary = recipe.summary || "No description available.";
    summary = summary.replace(/<[^>]*>/g, "");
    document.getElementById("recipe-summary").textContent = summary;

    // Ingredients
    var ingredientsHtml = "";
    if (recipe.extendedIngredients && recipe.extendedIngredients.length > 0) {
        recipe.extendedIngredients.forEach(function(ing) {
            ingredientsHtml += '<div class="ingredient-item">';
            ingredientsHtml += '<img src="https://spoonacular.com/cdn/ingredients_100x100/' + ing.image + '" alt="' + ing.name + '" onerror="this.style.display=\'none\'">';
            ingredientsHtml += '<span>' + ing.original + '</span>';
            ingredientsHtml += '</div>';
        });
    } else {
        ingredientsHtml = '<p style="color:#718096;font-size:14px;">No ingredients available.</p>';
    }
    document.getElementById("ingredients-list").innerHTML = ingredientsHtml;

    // Instructions
    var instructionsHtml = "";
    if (recipe.analyzedInstructions && recipe.analyzedInstructions.length > 0) {
        var steps = recipe.analyzedInstructions[0].steps;
        steps.forEach(function(step) {
            instructionsHtml += '<div class="instruction-step">';
            instructionsHtml += '<div class="step-number">' + step.number + '</div>';
            instructionsHtml += '<div class="step-text">' + step.step + '</div>';
            instructionsHtml += '</div>';
        });
    } else if (recipe.instructions) {
        var plainSteps = recipe.instructions.replace(/<[^>]*>/g, "").split(".");
        plainSteps.forEach(function(step, index) {
            if (step.trim()) {
                instructionsHtml += '<div class="instruction-step">';
                instructionsHtml += '<div class="step-number">' + (index + 1) + '</div>';
                instructionsHtml += '<div class="step-text">' + step.trim() + '</div>';
                instructionsHtml += '</div>';
            }
        });
    } else {
        instructionsHtml = '<p style="color:#718096;font-size:14px;">No instructions available.</p>';
    }
    document.getElementById("instructions-list").innerHTML = instructionsHtml;
}

// ─── LOAD NUTRITION ───────────────────────────────────
async function loadNutrition(id) {
    try {
        const res = await fetch(`${BASE_URL}/api/recipes/${id}/nutrition`, {
            credentials: "include"
        });

        if (!res.ok) return;

        const data = await res.json();
        var html = "";

        var items = [
            { label: "Calories", value: data.calories || "--" },
            { label: "Carbs", value: data.carbs || "--" },
            { label: "Protein", value: data.protein || "--" },
            { label: "Fat", value: data.fat || "--" }
        ];

        items.forEach(function(item) {
            html += '<div class="nutrition-item">';
            html += '<div class="nutrition-value">' + item.value + '</div>';
            html += '<div class="nutrition-label">' + item.label + '</div>';
            html += '</div>';
        });

        document.getElementById("nutrition-grid").innerHTML = html;

    } catch (err) {
        console.error("Nutrition error:", err);
    }
}

// ─── STAR RATING ──────────────────────────────────────
function setRating(rating) {
    selectedRating = rating;
    var stars = document.querySelectorAll(".star");
    stars.forEach(function(star, index) {
        if (index < rating) {
            star.classList.add("active");
        } else {
            star.classList.remove("active");
        }
    });
}

// ─── SUBMIT REVIEW ────────────────────────────────────
async function submitReview() {
    if (!selectedRating) {
        showReviewMsg("Please select a rating first!", "error");
        return;
    }

    const reviewText = document.getElementById("review-text").value.trim();

    try {
        const res = await fetch(`${BASE_URL}/api/reviews`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                recipe_id: currentRecipeId,
                rating: selectedRating,
                review_text: reviewText
            })
        });

        const data = await res.json();

        if (res.ok) {
            showReviewMsg("Review submitted! ✅", "success");
            document.getElementById("review-text").value = "";
            setRating(0);
            loadReviews(currentRecipeId);
        } else {
            showReviewMsg(data.error || "Failed to submit review", "error");
        }

    } catch (err) {
        showReviewMsg("Server error. Try again.", "error");
    }
}

// ─── LOAD REVIEWS ─────────────────────────────────────
async function loadReviews(id) {
    try {
        const res = await fetch(`${BASE_URL}/api/reviews/${id}`, {
            credentials: "include"
        });

        const data = await res.json();
        var html = "";

        if (!data.reviews || data.reviews.length === 0) {
            html = '<p style="color:#718096;font-size:14px;">No reviews yet. Be the first to review!</p>';
        } else {
            data.reviews.forEach(function(review) {
                var stars = "";
                for (var i = 0; i < 5; i++) {
                    stars += i < review.rating ? "★" : "☆";
                }
                var date = new Date(review.created_at).toLocaleDateString();
                html += '<div class="review-card">';
                html += '<div class="review-card-header">';
                html += '<span class="reviewer-name">👤 ' + review.username + '</span>';
                html += '<span class="review-stars">' + stars + '</span>';
                html += '</div>';
                html += '<div class="review-text">' + (review.review_text || "No comment") + '</div>';
                html += '<div class="review-date">' + date + '</div>';
                html += '</div>';
            });
        }

        document.getElementById("reviews-list").innerHTML = html;

    } catch (err) {
        console.error("Reviews error:", err);
    }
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
function showReviewMsg(msg, type) {
    var el = document.getElementById("review-msg");
    el.textContent = msg;
    el.className = type === "success" ? "success-msg" : "error-msg";
    setTimeout(function() {
        el.className = "hidden";
    }, 3000);
}