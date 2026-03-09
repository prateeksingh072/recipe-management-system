const BASE_URL = "";

function showError(msg) {
    const el = document.getElementById("error-msg");
    el.textContent = msg;
    el.classList.remove("hidden");
    document.getElementById("success-msg").classList.add("hidden");
}

function showSuccess(msg) {
    const el = document.getElementById("success-msg");
    el.textContent = msg;
    el.classList.remove("hidden");
    document.getElementById("error-msg").classList.add("hidden");
}

// ─── REGISTER ───────────────────────────────────────────
async function register() {
    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const skill_level = document.getElementById("skill_level").value;

    if (!username || !email || !password) {
        showError("All fields are required");
        return;
    }

    try {
        const res = await fetch(`${BASE_URL}/api/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ username, email, password, skill_level })
        });

        const data = await res.json();

        if (res.ok) {
            showSuccess("Account created! Redirecting...");
            setTimeout(() => window.location.href = "/pages/dashboard.html", 1500);
        } else {
            showError(data.error || "Registration failed");
        }
    } catch (err) {
        showError("Server error. Make sure Flask is running.");
    }
}

// ─── LOGIN ──────────────────────────────────────────────
async function loginUser() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
        showError("All fields are required");
        return;
    }

    try {
        const res = await fetch(`${BASE_URL}/api/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (res.ok) {
            showSuccess("Login successful! Redirecting...");
            setTimeout(() => window.location.href = "/pages/dashboard.html", 1500);
        } else {
            showError(data.error || "Login failed");
        }
    } catch (err) {
        showError("Server error. Make sure Flask is running.");
    }
}