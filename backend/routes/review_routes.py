from flask import Blueprint, request, jsonify, session
from dotenv import load_dotenv
import pymysql
import os

load_dotenv()

review_bp = Blueprint("review", __name__)

def get_db():
    return pymysql.connect(
        host=os.getenv("MYSQL_HOST"),
        user=os.getenv("MYSQL_USER"),
        password=os.getenv("MYSQL_PASSWORD"),
        database=os.getenv("MYSQL_DB"),
        cursorclass=pymysql.cursors.DictCursor
    )

# ─── SUBMIT REVIEW ───────────────────────────────────────
@review_bp.route("/api/reviews", methods=["POST"])
def submit_review():
    if "user_id" not in session:
        return jsonify({"error": "Not logged in"}), 401

    data = request.get_json()
    recipe_id = data.get("recipe_id")
    rating = data.get("rating")
    review_text = data.get("review_text", "")

    if not recipe_id or not rating:
        return jsonify({"error": "Recipe ID and rating are required"}), 400

    if not (1 <= int(rating) <= 5):
        return jsonify({"error": "Rating must be between 1 and 5"}), 400

    db = get_db()
    try:
        with db.cursor() as cursor:
            # Check if user already reviewed this recipe
            cursor.execute(
                "SELECT id FROM reviews WHERE user_id = %s AND recipe_id = %s",
                (session["user_id"], recipe_id)
            )
            existing = cursor.fetchone()

            if existing:
                # Update existing review
                cursor.execute("""
                    UPDATE reviews
                    SET rating = %s, review_text = %s
                    WHERE user_id = %s AND recipe_id = %s
                """, (rating, review_text, session["user_id"], recipe_id))
            else:
                # Insert new review
                cursor.execute("""
                    INSERT INTO reviews (user_id, recipe_id, rating, review_text)
                    VALUES (%s, %s, %s, %s)
                """, (session["user_id"], recipe_id, rating, review_text))

            db.commit()
        return jsonify({"message": "Review submitted successfully"}), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        db.close()


# ─── GET REVIEWS FOR A RECIPE ────────────────────────────
@review_bp.route("/api/reviews/<int:recipe_id>", methods=["GET"])
def get_reviews(recipe_id):
    db = get_db()
    try:
        with db.cursor() as cursor:
            cursor.execute("""
                SELECT r.id, r.rating, r.review_text, r.created_at,
                       u.username
                FROM reviews r
                JOIN users u ON r.user_id = u.id
                WHERE r.recipe_id = %s
                ORDER BY r.created_at DESC
            """, (recipe_id,))
            reviews = cursor.fetchall()

            # Average rating
            cursor.execute("""
                SELECT AVG(rating) as avg_rating, COUNT(*) as total
                FROM reviews WHERE recipe_id = %s
            """, (recipe_id,))
            stats = cursor.fetchone()

        # Convert datetime to string
        for review in reviews:
            if review["created_at"]:
                review["created_at"] = str(review["created_at"])

        return jsonify({
            "reviews": reviews,
            "avg_rating": round(float(stats["avg_rating"]), 1) if stats["avg_rating"] else 0,
            "total": stats["total"]
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        db.close()


# ─── GET USER'S OWN REVIEWS ──────────────────────────────
@review_bp.route("/api/reviews/user", methods=["GET"])
def get_user_reviews():
    if "user_id" not in session:
        return jsonify({"error": "Not logged in"}), 401

    db = get_db()
    try:
        with db.cursor() as cursor:
            cursor.execute("""
                SELECT r.id, r.recipe_id, r.rating, r.review_text, r.created_at
                FROM reviews r
                WHERE r.user_id = %s
                ORDER BY r.created_at DESC
            """, (session["user_id"],))
            reviews = cursor.fetchall()

        for review in reviews:
            if review["created_at"]:
                review["created_at"] = str(review["created_at"])

        return jsonify({"reviews": reviews}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        db.close()