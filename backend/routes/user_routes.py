from flask import Blueprint, request, jsonify, session
from dotenv import load_dotenv
import pymysql
import os

load_dotenv()

user_bp = Blueprint("user", __name__)

def get_db():
    return pymysql.connect(
        host=os.getenv("MYSQL_HOST"),
        user=os.getenv("MYSQL_USER"),
        password=os.getenv("MYSQL_PASSWORD"),
        database=os.getenv("MYSQL_DB"),
        cursorclass=pymysql.cursors.DictCursor
    )

# ─── GET PROFILE ────────────────────────────────────────
@user_bp.route("/api/profile", methods=["GET"])
def get_profile():
    if "user_id" not in session:
        return jsonify({"error": "Not logged in"}), 401

    db = get_db()
    try:
        with db.cursor() as cursor:
            cursor.execute("SELECT id, username, email, skill_level, created_at FROM users WHERE id = %s", (session["user_id"],))
            user = cursor.fetchone()

            cursor.execute("SELECT * FROM user_preferences WHERE user_id = %s", (session["user_id"],))
            preferences = cursor.fetchone()

        return jsonify({"user": user, "preferences": preferences}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        db.close()


# ─── UPDATE PROFILE ─────────────────────────────────────
@user_bp.route("/api/profile", methods=["PUT"])
def update_profile():
    if "user_id" not in session:
        return jsonify({"error": "Not logged in"}), 401

    data = request.get_json()
    skill_level = data.get("skill_level")

    db = get_db()
    try:
        with db.cursor() as cursor:
            cursor.execute(
                "UPDATE users SET skill_level = %s WHERE id = %s",
                (skill_level, session["user_id"])
            )
            db.commit()
        return jsonify({"message": "Profile updated"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        db.close()


# ─── SAVE PREFERENCES ───────────────────────────────────
@user_bp.route("/api/preferences", methods=["POST"])
def save_preferences():
    if "user_id" not in session:
        return jsonify({"error": "Not logged in"}), 401

    data = request.get_json()
    dietary_preference = data.get("dietary_preference", "")
    allergy = data.get("allergy", "")
    avoided_ingredients = data.get("avoided_ingredients", "")

    db = get_db()
    try:
        with db.cursor() as cursor:
            cursor.execute("SELECT id FROM user_preferences WHERE user_id = %s", (session["user_id"],))
            existing = cursor.fetchone()

            if existing:
                cursor.execute("""
                    UPDATE user_preferences
                    SET dietary_preference = %s, allergy = %s, avoided_ingredients = %s
                    WHERE user_id = %s
                """, (dietary_preference, allergy, avoided_ingredients, session["user_id"]))
            else:
                cursor.execute("""
                    INSERT INTO user_preferences (user_id, dietary_preference, allergy, avoided_ingredients)
                    VALUES (%s, %s, %s, %s)
                """, (session["user_id"], dietary_preference, allergy, avoided_ingredients))

            db.commit()
        return jsonify({"message": "Preferences saved"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        db.close()