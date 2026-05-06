from functools import wraps
from flask import jsonify
from flask_jwt_extended import get_jwt_identity


def jwt_required(fn):
    """Wrapper around @jwt_required() from flask-jwt-extended."""
    from flask_jwt_extended import jwt_required as _jwt_required
    @wraps(fn)
    @_jwt_required()
    def wrapper(*args, **kwargs):
        return fn(*args, **kwargs)
    return wrapper


def get_current_user():
    """Get current user dict from JWT identity."""
    from database import db
    from bson import ObjectId
    user_id = get_jwt_identity()
    user = db.users.find_one({'_id': ObjectId(user_id)})
    if user:
        user['_id'] = str(user['_id'])
    return user


def role_required(*roles):
    """Decorator factory: require one of the given roles + active status."""
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            user = get_current_user()
            if not user:
                return jsonify({'msg': 'User not found'}), 404
            if user.get('status') != 'active' and user.get('role') != 'admin':
                return jsonify({'msg': 'Account is not active'}), 403
            if user.get('role') not in roles:
                return jsonify({'msg': 'Insufficient permissions'}), 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator


def freelancer_required(fn):
    """Require freelancer role."""
    @wraps(fn)
    @role_required('freelancer', 'admin')
    def wrapper(*args, **kwargs):
        return fn(*args, **kwargs)
    return wrapper


def client_required(fn):
    """Require client role."""
    @wraps(fn)
    @role_required('client', 'admin')
    def wrapper(*args, **kwargs):
        return fn(*args, **kwargs)
    return wrapper


def admin_required(fn):
    """Require admin role."""
    @wraps(fn)
    @role_required('admin')
    def wrapper(*args, **kwargs):
        return fn(*args, **kwargs)
    return wrapper
