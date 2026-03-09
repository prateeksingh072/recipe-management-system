import requests
import os
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("SPOONACULAR_API_KEY")
BASE_URL = "https://api.spoonacular.com"

# ─── SEARCH RECIPES ─────────────────────────────────────
def search_recipes(query="", cuisine="", meal_type="", diet="", intolerances="", max_ready_time=None, number=12):
    params = {
        "apiKey": API_KEY,
        "number": number,
        "addRecipeInformation": True,
        "fillIngredients": True,
    }

    if query:
        params["query"] = query
    if cuisine:
        params["cuisine"] = cuisine
    if meal_type:
        params["type"] = meal_type
    if diet:
        params["diet"] = diet
    if intolerances:
        params["intolerances"] = intolerances
    if max_ready_time:
        params["maxReadyTime"] = max_ready_time

    try:
        res = requests.get(f"{BASE_URL}/recipes/complexSearch", params=params)
        res.raise_for_status()
        return res.json().get("results", [])
    except Exception as e:
        print(f"Search error: {e}")
        return []


# ─── GET RECIPE DETAILS ──────────────────────────────────
def get_recipe_details(recipe_id):
    params = {"apiKey": API_KEY}
    try:
        res = requests.get(f"{BASE_URL}/recipes/{recipe_id}/information", params=params)
        res.raise_for_status()
        return res.json()
    except Exception as e:
        print(f"Details error: {e}")
        return None


# ─── GET NUTRITION ───────────────────────────────────────
def get_nutrition(recipe_id):
    params = {"apiKey": API_KEY}
    try:
        res = requests.get(f"{BASE_URL}/recipes/{recipe_id}/nutritionWidget.json", params=params)
        res.raise_for_status()
        return res.json()
    except Exception as e:
        print(f"Nutrition error: {e}")
        return None