from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from database import db
from models.user import User
from middleware.auth import admin_required, get_current_user

profiles_bp = Blueprint('profiles', __name__, url_prefix='/api/profiles')


@profiles_bp.route('', methods=['GET'])
def list_profiles():
    users = User.find_all({'role': 'freelancer', 'status': 'active'})
    return jsonify({
        'profiles': [User.to_dict(u) for u in users]
    }), 200


@profiles_bp.route('/<id>', methods=['GET'])
def get_profile(id):
    user = User.find_by_id(id)
    if not user:
        return jsonify({'msg': 'Profile not found'}), 404
    if user.get('role') != 'freelancer':
        return jsonify({'msg': 'Not a freelancer profile'}), 404

    # Include gigs count
    from models.gig import Gig
    gigs = Gig.find_by_freelancer(id)
    profile = User.to_dict(user)
    profile['gigs_count'] = len(gigs)
    return jsonify({'profile': profile}), 200


@profiles_bp.route('', methods=['POST'])
@jwt_required()
def create_or_update_profile():
    current_user = get_current_user()
    if not current_user:
        return jsonify({'msg': 'User not found'}), 404

    if current_user.get('role') not in ('freelancer', 'admin'):
        return jsonify({'msg': 'Only freelancers can create profiles'}), 403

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
    if 'full_name' in data:
        update_data['full_name'] = data['full_name']
    if 'avatar_url' in data:
        update_data['avatar_url'] = data['avatar_url']

    User.update(str(current_user['_id']), update_data)
    updated_user = User.find_by_id(current_user['_id'])
    return jsonify({
        'msg': 'Profile updated successfully',
        'profile': User.to_dict(updated_user)
    }), 200


@profiles_bp.route('/<id>/validate', methods=['PUT'])
@jwt_required()
@admin_required
def validate_profile(id):
    data = request.get_json()
    user = User.find_by_id(id)
    if not user:
        return jsonify({'msg': 'User not found'}), 404

    new_status = data.get('status', 'active')
    if new_status not in ('active', 'blocked'):
        return jsonify({'msg': 'Invalid status. Use active or blocked.'}), 400

    User.update(id, {'status': new_status})
    updated_user = User.find_by_id(id)
    return jsonify({
        'msg': f'Profile status updated to {new_status}',
        'profile': User.to_dict(updated_user)
    }), 200
