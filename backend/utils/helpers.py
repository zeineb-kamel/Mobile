import os
import uuid
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
from flask import current_app


def hash_password(password):
    """Hash a password using Werkzeug."""
    return generate_password_hash(password)


def check_password(password_hash, password):
    """Check a password against its hash."""
    return check_password_hash(password_hash, password)


def allowed_file(filename):
    """Check if file extension is allowed."""
    if '.' not in filename:
        return False
    ext = filename.rsplit('.', 1)[1].lower()
    return ext in current_app.config.get('ALLOWED_EXTENSIONS', set())


def save_file(file):
    """Save an uploaded file to the uploads folder and return the filename."""
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        unique_name = f"{uuid.uuid4().hex}_{filename}"
        upload_dir = current_app.config.get('UPLOAD_FOLDER', 'uploads')
        os.makedirs(upload_dir, exist_ok=True)
        filepath = os.path.join(upload_dir, unique_name)
        file.save(filepath)
        return unique_name
    return None


def generate_download_token():
    """Generate a unique download token using UUID4."""
    return uuid.uuid4().hex
