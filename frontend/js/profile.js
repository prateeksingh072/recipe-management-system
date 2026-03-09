const BASE_URL = "";

// ─── LOAD PROFILE ON PAGE LOAD ───────────────────────
window.addEventListener("DOMContentLoaded", async () => {
    try {
        const res = await fetch(`${BASE_URL}/api/profile`, {
            credentials: "include"
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();
        const user = data.user;
        const prefs = data.preferences;

        // Fill profile card
        document.getElementById("profile-username").textContent = user.username;
        document.getElementById("profile-email").textContent = user.email;
        document.getElementById("profile-skill").textContent = user.skill_level;
        document.getElementById("skill_level").value = user.skill_level;

        // Fill preferences if they exist
        if (prefs) {
            document.getElementById("dietary_preference").value = prefs.dietary_preference || "";
            document.getElementById("allergy").value = prefs.allergy || "";
            document.getElementById("avoided_ingredients").value = prefs.avoided_ingredients || "";
        }

    } catch (err) {
        console.error("Failed to load profile", err);
    }
});

// ─── UPDATE PROFILE ──────────────────────────────────
async function updateProfile() {
    const skill_level = document.getElementById("skill_level").value;

    const res = await fetch(`${BASE_URL}/api/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ skill_level })
    });

    const data = await res.json();
    if (res.ok) {
        document.getElementById("profile-skill").textContent = skill_level;
        showPrefMsg("Profile updated successfully! ✅");
    } else {
        showPrefMsg(data.error || "Failed to update");
    }
}

// ─── SAVE PREFERENCES ────────────────────────────────
async function savePreferences() {
    const dietary_preference = document.getElementById("dietary_preference").value;
    const allergy = document.getElementById("allergy").value;
    const avoided_ingredients = document.getElementById("avoided_ingredients").value;

    const res = await fetch(`${BASE_URL}/api/preferences`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ dietary_preference, allergy, avoided_ingredients })
    });

    const data = await res.json();
    if (res.ok) {
        showPrefMsg("Preferences saved successfully! ✅");
    } else {
        showPrefMsg(data.error || "Failed to save");
    }
}

// ─── LOGOUT ──────────────────────────────────────────
async function logout() {
    await fetch(`${BASE_URL}/api/logout`, {
        method: "POST",
        credentials: "include"
    });
    window.location.href = "login.html";
}

function showPrefMsg(msg) {
    const el = document.getElementById("pref-msg");
    el.textContent = msg;
    el.classList.remove("hidden");
    setTimeout(() => el.classList.add("hidden"), 3000);
}
```

---

## Step 6 — Test it!

Make sure Flask is running, then open:
```
frontend/pages/profile.html