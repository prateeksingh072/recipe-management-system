from flask import Flask, send_from_directory
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from flask_caching import Cache
from config import Config
from dotenv import load_dotenv
import pymysql
import os

load_dotenv()

app = Flask(__name__)
app.config.from_object(Config)
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = False
app.config["PERMANENT_SESSION_LIFETIME"] = 86400

CORS(app, supports_credentials=True)
bcrypt = Bcrypt(app)
cache = Cache(app)

def get_db():
    return pymysql.connect(
        host=os.getenv("MYSQL_HOST"),
        user=os.getenv("MYSQL_USER"),
        password=os.getenv("MYSQL_PASSWORD"),
        database=os.getenv("MYSQL_DB"),
        cursorclass=pymysql.cursors.DictCursor
    )

# ─── Serve Frontend ──────────────────────────────────────
BASE_DIR = os.path.dirname(__file__)

@app.route("/")
def index():
    return send_from_directory(os.path.join(BASE_DIR, "../frontend/pages"), "login.html")

@app.route("/dashboard")
def dashboard():
    return send_from_directory(os.path.join(BASE_DIR, "../frontend/pages"), "dashboard.html")
@app.route("/pages/<path:filename>")
def pages(filename):
    return send_from_directory(os.path.join(BASE_DIR, "../frontend/pages"), filename)

@app.route("/css/<path:filename>")
def css(filename):
    return send_from_directory(os.path.join(BASE_DIR, "../frontend/css"), filename)

@app.route("/js/<path:filename>")
def js(filename):
    return send_from_directory(os.path.join(BASE_DIR, "../frontend/js"), filename)

# ─── Register Routes ─────────────────────────────────────
from routes.auth_routes import auth_bp
from routes.user_routes import user_bp
from routes.recipe_routes import recipe_bp
from routes.review_routes import review_bp

app.register_blueprint(auth_bp)
app.register_blueprint(user_bp)
app.register_blueprint(recipe_bp)
app.register_blueprint(review_bp)

if __name__ == "__main__":
    app.run(debug=True)