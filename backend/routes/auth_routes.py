from flask import Blueprint, request, jsonify, session
from flask_bcrypt import Bcrypt
import pymysql
import os
from dotenv import load_dotenv
load_dotenv()
auth_bp = Blueprint("auth", __name__)

def get_db():
    return pymysql.connect(
        host=os.getenv("MYSQL_HOST"),
        user=os.getenv("MYSQL_USER"),
        password=os.getenv("MYSQL_PASSWORD"),
        database=os.getenv("MYSQL_DB"),
        cursorclass=pymysql.cursors.DictCursor
    )

bcrypt = Bcrypt()

# ─── REGISTER ───────────────────────────────────────────
@auth_bp.route("/api/register", methods=["POST"])
def register():
    data = request.get_json()
    username = data.get("username", "").strip()
    email = data.get("email", "").strip()
    password = data.get("password", "").strip()
    skill_level = data.get("skill_level", "beginner")

    if not username or not email or not password:
        return jsonify({"error": "All fields are required"}), 400

    hashed_pw = bcrypt.generate_password_hash(password).decode("utf-8")

    db = get_db()
    try:
        with db.cursor() as cursor:
            cursor.execute("SELECT id FROM users WHERE email = %s", (email,))
            if cursor.fetchone():
                return jsonify({"error": "Email already registered"}), 409

            cursor.execute(
                "INSERT INTO users (username, email, password, skill_level) VALUES (%s, %s, %s, %s)",
                (username, email, hashed_pw, skill_level)
            )
            db.commit()
            user_id = cursor.lastrowid

        session["user_id"] = user_id
        session["username"] = username
        return jsonify({"message": "Registration successful", "user_id": user_id, "username": username}), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        db.close()


# ─── LOGIN ──────────────────────────────────────────────
@auth_bp.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email", "").strip()
    password = data.get("password", "").strip()

    if not email or not password:
        return jsonify({"error": "All fields are required"}), 400

    db = get_db()
    try:
        with db.cursor() as cursor:
            cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
            user = cursor.fetchone()

            if not user or not bcrypt.check_password_hash(user["password"], password):
                return jsonify({"error": "Invalid email or password"}), 401

        session["user_id"] = user["id"]
        session["username"] = user["username"]
        return jsonify({"message": "Login successful", "user_id": user["id"], "username": user["username"]}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        db.close()


# ─── LOGOUT ─────────────────────────────────────────────
@auth_bp.route("/api/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"message": "Logged out successfully"}), 200


# ─── CHECK SESSION ──────────────────────────────────────
@auth_bp.route("/api/session", methods=["GET"])
def check_session():
    if "user_id" in session:
        return jsonify({"logged_in": True, "user_id": session["user_id"], "username": session["username"]}), 200
    return jsonify({"logged_in": False}), 200