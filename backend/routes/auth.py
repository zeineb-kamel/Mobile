from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from bson import ObjectId
from database import db
from models.user import User
from utils.helpers import hash_password, check_password
from middleware.auth import jwt_required as auth_jwt_required, get_current_user

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    if not data:
        return jsonify({'msg': 'No input data provided'}), 400

    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    full_name = data.get('full_name', '').strip()
    role = data.get('role', 'freelancer')

    if not email or not password or not full_name:
        return jsonify({'msg': 'Email, password and full_name are required'}), 400

    if role not in ('freelancer', 'client'):
        return jsonify({'msg': 'Role must be freelancer or client'}), 400

    if len(password) < 6:
        return jsonify({'msg': 'Password must be at least 6 characters'}), 400

    existing = User.find_by_email(email)
    if existing:
        return jsonify({'msg': 'Email already registered'}), 400

    user_data = {
        'email': email,
        'password_hash': hash_password(password),
        'full_name': full_name,
        'role': role,
        'status': 'active',
        'bio': '',
        'skills': [],
        'phone': '',
        'avatar_url': ''
    }

    user_id = User.save(user_data)
    access_token = create_access_token(
        identity=str(user_id),
        additional_claims={
            'role': role,
            'id': str(user_id),
            'status': 'active'
        }
    )

    user = User.find_by_id(user_id)
    return jsonify({
        'msg': 'User registered successfully',
        'access_token': access_token,
        'user': User.to_dict(user)
    }), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data:
        return jsonify({'msg': 'No input data provided'}), 400

    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'msg': 'Email and password are required'}), 400

    user = User.find_by_email(email)
    if not user or not check_password(user['password_hash'], password):
        return jsonify({'msg': 'Invalid email or password'}), 401

    if user.get('status') == 'blocked':
        return jsonify({'msg': 'Account is blocked. Contact admin.'}), 403

    access_token = create_access_token(
        identity=str(user['_id']),
        additional_claims={
            'role': user.get('role'),
            'id': str(user['_id']),
            'status': user.get('status')
        }
    )
    return jsonify({
        'msg': 'Login successful',
        'access_token': access_token,
        'user': User.to_dict(user)
    }), 200


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_me():
    user = get_current_user()
    if not user:
        return jsonify({'msg': 'User not found'}), 404
    return jsonify({'user': User.to_dict(user)}), 200


@auth_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    user = get_current_user()
    if not user:
        return jsonify({'msg': 'User not found'}), 404

    data = request.get_json()
    if not data:
        return jsonify({'msg': 'No input data provided'}), 400

    update_data = {}
    if 'bio' in data:
        update_data['bio'] = data['bio']
    if 'skills' in data:
        update_data['skills'] = data['skills'] if isinstance(data['skills'], list) else []
    if 'phone' in data:
        update_data['phone'] = data['phone']
    if 'avatar_url' in data:
        update_data['avatar_url'] = data['avatar_url']
    if 'full_name' in data:
        update_data['full_name'] = data['full_name']
    if 'status' in data:
        update_data['status'] = data['status']

    if update_data:
        User.update(str(user['_id']), update_data)

    updated_user = User.find_by_id(user['_id'])
    return jsonify({
        'msg': 'Profile updated successfully',
        'user': User.to_dict(updated_user)
    }), 200


@auth_bp.route('/profile/<id>', methods=['GET'])
@jwt_required()
def get_user_profile(id):
    user = User.find_by_id(id)
    if not user:
        return jsonify({'msg': 'User not found'}), 404
    return jsonify({'user': User.to_dict(user)}), 200
