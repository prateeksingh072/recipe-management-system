from flask import Blueprint, request, jsonify, session
from services.spoonacular import search_recipes, get_recipe_details, get_nutrition
from dotenv import load_dotenv
import pymysql
import json
import os

load_dotenv()

recipe_bp = Blueprint("recipe", __name__)

def get_db():
    return pymysql.connect(
        host=os.getenv("MYSQL_HOST"),
        user=os.getenv("MYSQL_USER"),
        password=os.getenv("MYSQL_PASSWORD"),
        database=os.getenv("MYSQL_DB"),
        cursorclass=pymysql.cursors.DictCursor
    )

# ─── SEARCH RECIPES ─────────────────────────────────────
@recipe_bp.route("/api/recipes/search", methods=["GET"])
def search():
    query = request.args.get("query", "")
    cuisine = request.args.get("cuisine", "")
    meal_type = request.args.get("meal_type", "")
    diet = request.args.get("diet", "")
    intolerances = request.args.get("intolerances", "")
    max_ready_time = request.args.get("max_ready_time", None)

    # Check cache first
    db = get_db()
    try:
        results = search_recipes(query, cuisine, meal_type, diet, intolerances, max_ready_time)

        # Cache each recipe
        with db.cursor() as cursor:
            for recipe in results:
                cursor.execute("SELECT recipe_id FROM cached_recipes WHERE recipe_id = %s", (recipe["id"],))
                if not cursor.fetchone():
                    cursor.execute(
                        "INSERT INTO cached_recipes (recipe_id, recipe_data) VALUES (%s, %s)",
                        (recipe["id"], json.dumps(recipe))
                    )
            db.commit()

        return jsonify({"results": results}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        db.close()


# ─── GET RECIPE DETAILS ──────────────────────────────────
@recipe_bp.route("/api/recipes/<int:recipe_id>", methods=["GET"])
def recipe_detail(recipe_id):
    db = get_db()
    try:
        # Check cache first
        with db.cursor() as cursor:
            cursor.execute("SELECT recipe_data FROM cached_recipes WHERE recipe_id = %s", (recipe_id,))
            cached = cursor.fetchone()

        if cached:
            return jsonify(json.loads(cached["recipe_data"])), 200

        # Fetch from API
        recipe = get_recipe_details(recipe_id)
        if not recipe:
            return jsonify({"error": "Recipe not found"}), 404

        # Save to cache
        with db.cursor() as cursor:
            cursor.execute(
                "INSERT INTO cached_recipes (recipe_id, recipe_data) VALUES (%s, %s) ON DUPLICATE KEY UPDATE recipe_data = %s",
                (recipe_id, json.dumps(recipe), json.dumps(recipe))
            )
            db.commit()

        return jsonify(recipe), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        db.close()


# ─── GET NUTRITION ───────────────────────────────────────
@recipe_bp.route("/api/recipes/<int:recipe_id>/nutrition", methods=["GET"])
def nutrition(recipe_id):
    try:
        data = get_nutrition(recipe_id)
        if not data:
            return jsonify({"error": "Nutrition not found"}), 404
        return jsonify(data), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500