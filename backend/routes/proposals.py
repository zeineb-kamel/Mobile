from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from database import db
from models.proposal import Proposal
from models.offer import Offer
from models.user import User
from middleware.auth import freelancer_required, client_required, get_current_user

proposals_bp = Blueprint('proposals', __name__, url_prefix='/api/proposals')


@proposals_bp.route('', methods=['GET'])
@jwt_required()
def list_proposals():
    current_user = get_current_user()
    if not current_user:
        return jsonify({'msg': 'User not found'}), 404

    role = current_user.get('role')

    if role == 'client':
        # Get proposals for my offers
        my_offers = Offer.find_all({'client_id': ObjectId(str(current_user['_id']))})
        offer_ids = [o['_id'] for o in my_offers]
        proposals = list(db.proposals.find({'offer_id': {'$in': offer_ids}}))
    elif role == 'freelancer':
        # Get my proposals
        proposals = Proposal.find_by_freelancer(str(current_user['_id']))
    else:
        proposals = list(db.proposals.find({}))

    result = []
    for prop in proposals:
        p = Proposal.to_dict(prop)
        freelancer = User.find_by_id(prop['freelancer_id'])
        if freelancer:
            p['freelancer'] = User.to_dict(freelancer)
        offer = Offer.find_by_id(prop['offer_id'])
        if offer:
            p['offer'] = Offer.to_dict(offer)
        result.append(p)

    return jsonify({'proposals': result}), 200


@proposals_bp.route('', methods=['POST'])
@jwt_required()
@freelancer_required
def submit_proposal():
    current_user = get_current_user()
    data = request.get_json()
    if not data:
        return jsonify({'msg': 'No input data provided'}), 400

    offer_id = data.get('offer_id', '')
    amount = data.get('amount')
    message = data.get('message', '').strip()

    if not offer_id or amount is None:
        return jsonify({'msg': 'offer_id and amount are required'}), 400

    offer = Offer.find_by_id(offer_id)
    if not offer:
        return jsonify({'msg': 'Offer not found'}), 404

    if offer.get('status') != 'open':
        return jsonify({'msg': 'This offer is no longer accepting proposals'}), 400

    try:
        amount = float(amount)
    except (TypeError, ValueError):
        return jsonify({'msg': 'Amount must be a valid number'}), 400

    # Check if freelancer already submitted a proposal
    existing = db.proposals.find_one({
        'freelancer_id': ObjectId(str(current_user['_id'])),
        'offer_id': ObjectId(offer_id)
    })
    if existing:
        return jsonify({'msg': 'You have already submitted a proposal for this offer'}), 400

    proposal_data = {
        'freelancer_id': ObjectId(str(current_user['_id'])),
        'offer_id': ObjectId(offer_id),
        'amount': amount,
        'message': message,
        'status': 'pending'
    }

    proposal_id = Proposal.save(proposal_data)
    proposal = Proposal.find_by_id(proposal_id)
    return jsonify({
        'msg': 'Proposal submitted successfully',
        'proposal': Proposal.to_dict(proposal)
    }), 201


@proposals_bp.route('/<id>', methods=['PUT'])
@jwt_required()
def review_proposal(id):
    """Client accepts or rejects a proposal."""
    current_user = get_current_user()
    proposal = Proposal.find_by_id(id)
    if not proposal:
        return jsonify({'msg': 'Proposal not found'}), 404

    offer = Offer.find_by_id(proposal['offer_id'])
    if not offer:
        return jsonify({'msg': 'Associated offer not found'}), 404

    if str(offer['client_id']) != str(current_user['_id']):
        return jsonify({'msg': 'Only the offer owner can review proposals'}), 403

    data = request.get_json()
    new_status = data.get('status', '')

    if new_status not in ('accepted', 'rejected'):
        return jsonify({'msg': 'Invalid status. Use accepted or rejected.'}), 400

    Proposal.update(id, {'status': new_status})

    if new_status == 'accepted':
        # Update offer status to in_progress
        Offer.update(str(offer['_id']), {'status': 'in_progress'})
        # Reject all other pending proposals for this offer
        db.proposals.update_many(
            {
                'offer_id': offer['_id'],
                '_id': {'$ne': ObjectId(id)},
                'status': 'pending'
            },
            {'$set': {'status': 'rejected'}}
        )

    updated_proposal = Proposal.find_by_id(id)
    return jsonify({
        'msg': f'Proposal {new_status} successfully',
        'proposal': Proposal.to_dict(updated_proposal)
    }), 200
