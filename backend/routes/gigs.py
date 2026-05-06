from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from database import db
from models.gig import Gig
from models.user import User
from middleware.auth import freelancer_required, admin_required, get_current_user

gigs_bp = Blueprint('gigs', __name__, url_prefix='/api/gigs')


@gigs_bp.route('', methods=['GET'])
def list_gigs():
    query = {}
    search = request.args.get('search', '')
    tags = request.args.get('tags', '')

    query['status'] = 'approved'

    if search:
        query['$or'] = [
            {'title': {'$regex': search, '$options': 'i'}},
            {'description': {'$regex': search, '$options': 'i'}}
        ]

    if tags:
        tag_list = [t.strip() for t in tags.split(',') if t.strip()]
        if tag_list:
            query['tags'] = {'$in': tag_list}

    gigs = Gig.find_all(query, sort=[('created_at', -1)])

    result = []
    for gig in gigs:
        g = Gig.to_dict(gig)
        freelancer = User.find_by_id(gig['freelancer_id'])
        if freelancer:
            g['freelancer'] = User.to_dict(freelancer)
        result.append(g)

    return jsonify({'gigs': result}), 200


@gigs_bp.route('/mine', methods=['GET'])
@jwt_required()
def list_my_gigs():
    current_user = get_current_user()
    if not current_user:
        return jsonify({'msg': 'User not found'}), 404
    gigs = Gig.find_by_freelancer(str(current_user['_id']))
    result = []
    for gig in gigs:
        g = Gig.to_dict(gig)
        freelancer = User.find_by_id(gig['freelancer_id'])
        if freelancer:
            g['freelancer'] = User.to_dict(freelancer)
        result.append(g)
    return jsonify({'gigs': result}), 200


@gigs_bp.route('/<id>', methods=['GET'])
def get_gig(id):
    gig = Gig.find_by_id(id)
    if not gig:
        return jsonify({'msg': 'Gig not found'}), 404

    result = Gig.to_dict(gig)
    freelancer = User.find_by_id(gig['freelancer_id'])
    if freelancer:
        result['freelancer'] = User.to_dict(freelancer)
    return jsonify({'gig': result}), 200


@gigs_bp.route('', methods=['POST'])
@jwt_required()
@freelancer_required
def create_gig():
    current_user = get_current_user()
    data = request.get_json()
    if not data:
        return jsonify({'msg': 'No input data provided'}), 400

    title = data.get('title', '').strip()
    description = data.get('description', '').strip()
    price = data.get('price')

    if not title or not description or price is None:
        return jsonify({'msg': 'Title, description and price are required'}), 400

    try:
        price = float(price)
    except (TypeError, ValueError):
        return jsonify({'msg': 'Price must be a valid number'}), 400

    gig_data = {
        'freelancer_id': ObjectId(str(current_user['_id'])),
        'title': title,
        'description': description,
        'price': price,
        'tags': data.get('tags', []),
        'status': 'pending'
    }

    gig_id = Gig.save(gig_data)
    gig = Gig.find_by_id(gig_id)
    return jsonify({
        'msg': 'Gig created successfully, pending approval',
        'gig': Gig.to_dict(gig)
    }), 201


@gigs_bp.route('/<id>', methods=['PUT'])
@jwt_required()
def update_gig(id):
    current_user = get_current_user()
    gig = Gig.find_by_id(id)
    if not gig:
        return jsonify({'msg': 'Gig not found'}), 404

    if str(gig['freelancer_id']) != str(current_user['_id']) and current_user.get('role') != 'admin':
        return jsonify({'msg': 'Not authorized to update this gig'}), 403

    data = request.get_json()
    if not data:
        return jsonify({'msg': 'No input data provided'}), 400

    update_data = {}
    if 'title' in data:
        update_data['title'] = data['title']
    if 'description' in data:
        update_data['description'] = data['description']
    if 'price' in data:
        try:
            update_data['price'] = float(data['price'])
        except (TypeError, ValueError):
            return jsonify({'msg': 'Price must be a valid number'}), 400
    if 'tags' in data:
        update_data['tags'] = data['tags'] if isinstance(data['tags'], list) else []

    Gig.update(id, update_data)
    updated_gig = Gig.find_by_id(id)
    return jsonify({
        'msg': 'Gig updated successfully',
        'gig': Gig.to_dict(updated_gig)
    }), 200


@gigs_bp.route('/<id>', methods=['DELETE'])
@jwt_required()
def delete_gig(id):
    current_user = get_current_user()
    gig = Gig.find_by_id(id)
    if not gig:
        return jsonify({'msg': 'Gig not found'}), 404

    if str(gig['freelancer_id']) != str(current_user['_id']) and current_user.get('role') != 'admin':
        return jsonify({'msg': 'Not authorized to delete this gig'}), 403

    Gig.delete(id)
    return jsonify({'msg': 'Gig deleted successfully'}), 200


@gigs_bp.route('/<id>/validate', methods=['PUT'])
@jwt_required()
@admin_required
def validate_gig(id):
    data = request.get_json()
    gig = Gig.find_by_id(id)
    if not gig:
        return jsonify({'msg': 'Gig not found'}), 404

    new_status = data.get('status', 'approved')
    if new_status not in ('approved', 'rejected'):
        return jsonify({'msg': 'Invalid status. Use approved or rejected.'}), 400

    Gig.update(id, {'status': new_status})
    updated_gig = Gig.find_by_id(id)
    return jsonify({
        'msg': f'Gig {new_status} successfully',
        'gig': Gig.to_dict(updated_gig)
    }), 200
