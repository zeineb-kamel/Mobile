from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from database import db
from models.offer import Offer
from models.proposal import Proposal
from models.user import User
from middleware.auth import client_required, get_current_user

offers_bp = Blueprint('offers', __name__, url_prefix='/api/offers')


@offers_bp.route('', methods=['GET'])
def list_offers():
    query = {'status': 'open'}
    search = request.args.get('search', '')

    if search:
        query['$or'] = [
            {'title': {'$regex': search, '$options': 'i'}},
            {'description': {'$regex': search, '$options': 'i'}}
        ]

    offers = Offer.find_all(query, sort=[('created_at', -1)])

    result = []
    for offer in offers:
        o = Offer.to_dict(offer)
        client = User.find_by_id(offer['client_id'])
        if client:
            o['client'] = User.to_dict(client)
        result.append(o)

    return jsonify({'offers': result}), 200


@offers_bp.route('/mine', methods=['GET'])
@jwt_required()
def list_my_offers():
    current_user = get_current_user()
    if not current_user:
        return jsonify({'msg': 'User not found'}), 404
    offers = Offer.find_all({'client_id': ObjectId(str(current_user['_id']))},
                            sort=[('created_at', -1)])
    result = []
    for offer in offers:
        o = Offer.to_dict(offer)
        client = User.find_by_id(offer['client_id'])
        if client:
            o['client'] = User.to_dict(client)
        # Count proposals for this offer
        proposals = Proposal.find_by_offer(str(offer['_id']))
        o['proposal_count'] = len(proposals)
        result.append(o)
    return jsonify({'offers': result}), 200


@offers_bp.route('/<id>', methods=['GET'])
def get_offer(id):
    offer = Offer.find_by_id(id)
    if not offer:
        return jsonify({'msg': 'Offer not found'}), 404

    result = Offer.to_dict(offer)
    client = User.find_by_id(offer['client_id'])
    if client:
        result['client'] = User.to_dict(client)

    # Include proposals for this offer with freelancer data
    proposals = Proposal.find_by_offer(id)
    result['proposals'] = []
    for p in proposals:
        prop_data = Proposal.to_dict(p)
        freelancer = User.find_by_id(p['freelancer_id'])
        if freelancer:
            prop_data['freelancer'] = User.to_dict(freelancer)
            prop_data['freelancer_name'] = freelancer.get('full_name', 'Freelancer')
        result['proposals'].append(prop_data)

    return jsonify({'offer': result}), 200


@offers_bp.route('', methods=['POST'])
@jwt_required()
@client_required
def create_offer():
    current_user = get_current_user()
    data = request.get_json()
    if not data:
        return jsonify({'msg': 'No input data provided'}), 400

    title = data.get('title', '').strip()
    description = data.get('description', '').strip()
    budget = data.get('budget')

    if not title or not description or budget is None:
        return jsonify({'msg': 'Title, description and budget are required'}), 400

    try:
        budget = float(budget)
    except (TypeError, ValueError):
        return jsonify({'msg': 'Budget must be a valid number'}), 400

    offer_data = {
        'client_id': ObjectId(str(current_user['_id'])),
        'title': title,
        'description': description,
        'budget': budget,
        'deadline': data.get('deadline', ''),
        'status': 'open'
    }

    offer_id = Offer.save(offer_data)
    offer = Offer.find_by_id(offer_id)
    return jsonify({
        'msg': 'Offer created successfully',
        'offer': Offer.to_dict(offer)
    }), 201


@offers_bp.route('/<id>', methods=['PUT'])
@jwt_required()
def update_offer(id):
    current_user = get_current_user()
    offer = Offer.find_by_id(id)
    if not offer:
        return jsonify({'msg': 'Offer not found'}), 404

    if str(offer['client_id']) != str(current_user['_id']):
        return jsonify({'msg': 'Not authorized to update this offer'}), 403

    data = request.get_json()
    if not data:
        return jsonify({'msg': 'No input data provided'}), 400

    update_data = {}
    if 'title' in data:
        update_data['title'] = data['title']
    if 'description' in data:
        update_data['description'] = data['description']
    if 'budget' in data:
        try:
            update_data['budget'] = float(data['budget'])
        except (TypeError, ValueError):
            return jsonify({'msg': 'Budget must be a valid number'}), 400
    if 'deadline' in data:
        update_data['deadline'] = data['deadline']
    if 'status' in data:
        if data['status'] in ('open', 'in_progress', 'completed', 'cancelled'):
            update_data['status'] = data['status']
        else:
            return jsonify({'msg': 'Invalid status value'}), 400

    Offer.update(id, update_data)
    updated_offer = Offer.find_by_id(id)
    return jsonify({
        'msg': 'Offer updated successfully',
        'offer': Offer.to_dict(updated_offer)
    }), 200


@offers_bp.route('/<id>', methods=['DELETE'])
@jwt_required()
def delete_offer(id):
    current_user = get_current_user()
    offer = Offer.find_by_id(id)
    if not offer:
        return jsonify({'msg': 'Offer not found'}), 404

    if str(offer['client_id']) != str(current_user['_id']):
        return jsonify({'msg': 'Not authorized to delete this offer'}), 403

    Offer.delete(id)
    return jsonify({'msg': 'Offer deleted successfully'}), 200
