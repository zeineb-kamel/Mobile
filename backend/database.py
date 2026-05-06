"""
Database module - single source of truth for MongoDB connection.
All models and routes should import db from here, not from app.
"""
from flask_pymongo import PyMongo
from pymongo import MongoClient

# PyMongo extension to be initialized with Flask app
mongo = PyMongo()

# Database reference (set during app initialization)
db = None
cx = None

def get_db():
    """Get the database instance. Must be called after app initialization."""
    global db
    if db is None:
        db = mongo.db
    return db

def init_db(app):
    """Initialize database connection with Flask app."""
    global db, cx
    mongo.init_app(app)
    with app.app_context():
        try:
            mongo.db.command('ping')
            print("MongoDB connected successfully")
        except Exception as e:
            print(f"MongoDB connection error: {e}")
        db = mongo.db
        cx = mongo.cx
        print(f"Database: {db}")
    return db
