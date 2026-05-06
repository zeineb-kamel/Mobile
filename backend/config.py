import os

class Config:
    MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/freelancehub')
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'super-secret-key-freelancehub-2026')
    JWT_ACCESS_TOKEN_EXPIRES = 60 * 60 * 24  # 24 hours
    UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
    ALLOWED_EXTENSIONS = {'pdf', 'png', 'jpg', 'jpeg', 'zip', 'tar', 'gz', 'rar'}
    MAX_CONTENT_LENGTH = 50 * 1024 * 1024  # 50 MB max upload
