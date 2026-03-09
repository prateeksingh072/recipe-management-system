const BASE_URL = "";

// ─── ON PAGE LOAD ─────────────────────────────────────
document.addEventListener("DOMContentLoaded", function() {
    checkSession();
    loadDashboard();
});

// ─── CHECK SESSION ────────────────────────────────────
async function checkSession() {
    try {
        const res = await fetch(`${BASE_URL}/api/session`, {
            credentials: "include"
        });
        const data = await res.json();

        if (!data.logged_in) {
            window.location.href = "/";
            return;
        }

        document.getElementById("username").textContent = data.username;

    } catch (err) {
        window.location.href = "/";
    }
}

// ─── LOAD DASHBOARD DATA ──────────────────────────────
async function loadDashboard() {
    try {
        // Load profile & preferences
        const profileRes = await fetch(`${BASE_URL}/api/profile`, {
            credentials: "include"
        });
        const profileData = await profileRes.json();

        if (profileData.user) {
            document.getElementById("skill-level").textContent = profileData.user.skill_level || "--";
        }

        if (profileData.preferences) {
            document.getElementById("diet-pref").textContent = profileData.preferences.dietary_preference || "None";
            document.getElementById("allergies").textContent = profileData.preferences.allergy || "None";
        } else {
            document.getElementById("diet-pref").textContent = "Not set";
            document.getElementById("allergies").textContent = "None";
        }

    } catch (err) {
        console.error("Profile load error:", err);
    }

    try {
        // Load user reviews
        const reviewRes = await fetch(`${BASE_URL}/api/reviews/user`, {
            credentials: "include"
        });
        const reviewData = await reviewRes.json();
        const reviews = reviewData.reviews || [];

        document.getElementById("total-reviews").textContent = reviews.length;
        renderRecentReviews(reviews);

    } catch (err) {
        console.error("Reviews load error:", err);
    }
}

// ─── RENDER RECENT REVIEWS ────────────────────────────
function renderRecentReviews(reviews) {
    const container = document.getElementById("recent-reviews");

    if (reviews.length === 0) {
        container.innerHTML = '<div class="no-reviews-msg">😊 You have not reviewed any recipes yet. <a href="search.html" style="color:#667eea;font-weight:600;">Start exploring!</a></div>';
        return;
    }

    var html = "";
    reviews.slice(0, 5).forEach(function(review) {
        var stars = "";
        for (var i = 0; i < 5; i++) {
            stars += i < review.rating ? "★" : "☆";
        }
        var date = new Date(review.created_at).toLocaleDateString();
        html += '<div class="recent-review-card">';
        html += '<div class="recent-review-left">';
        html += '<div class="recent-review-recipe">Recipe #' + review.recipe_id + '</div>';
        html += '<div class="recent-review-comment">' + (review.review_text || "No comment") + '</div>';
        html += '</div>';
        html += '<div class="recent-review-right">';
        html += '<div class="recent-review-stars">' + stars + '</div>';
        html += '<div class="recent-review-date">' + date + '</div>';
        html += '</div>';
        html += '</div>';
    });

    container.innerHTML = html;
}

// ─── LOGOUT ───────────────────────────────────────────
async function logout() {
    await fetch(`${BASE_URL}/api/logout`, {
        method: "POST",
        credentials: "include"
    });
    window.location.href = "/";
}