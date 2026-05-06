from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import db
from models.user import User
from models.gig import Gig
from models.product import Product
from models.order import Order
from models.offer import Offer
from middleware.auth import admin_required, get_current_user

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')


@admin_bp.route('/stats', methods=['GET'])
@jwt_required()
@admin_required
def get_stats():
    users_count = User.count()
    freelancers_count = User.count({'role': 'freelancer'})
    clients_count = User.count({'role': 'client'})
    gigs_count = Gig.count()
    approved_gigs = Gig.count({'status': 'approved'})
    pending_gigs = Gig.count({'status': 'pending'})
    products_count = Product.count()
    approved_products = Product.count({'status': 'approved'})
    pending_products = Product.count({'status': 'pending'})
    orders_count = Order.count()
    offers_count = Offer.count()
    open_offers = Offer.count({'status': 'open'})

    return jsonify({
        'stats': {
            'users': {
                'total': users_count,
                'freelancers': freelancers_count,
                'clients': clients_count
            },
            'gigs': {
                'total': gigs_count,
                'approved': approved_gigs,
                'pending': pending_gigs
            },
            'products': {
                'total': products_count,
                'approved': approved_products,
                'pending': pending_products
            },
            'orders': {
                'total': orders_count
            },
            'offers': {
                'total': offers_count,
                'open': open_offers
            }
        }
    }), 200


@admin_bp.route('/pending', methods=['GET'])
@jwt_required()
@admin_required
def get_pending_items():
    # Pending freelancer profiles
    pending_freelancers = User.find_all({'role': 'freelancer', 'status': 'pending'})

    # Pending gigs
    pending_gigs = Gig.find_all({'status': 'pending'})

    # Pending products
    pending_products = Product.find_all({'status': 'pending'})

    return jsonify({
        'pending': {
            'profiles': [User.to_dict(u) for u in pending_freelancers],
            'gigs': [Gig.to_dict(g) for g in pending_gigs],
            'products': [Product.to_dict(p) for p in pending_products]
        }
    }), 200


@admin_bp.route('/users', methods=['GET'])
@jwt_required()
@admin_required
def list_users():
    status_filter = request.args.get('status', '')
    query = {}
    if status_filter:
        query['status'] = status_filter
    users = User.find_all(query)
    return jsonify({'users': [User.to_dict(u) for u in users]}), 200


@admin_bp.route('/users/<id>/status', methods=['PUT'])
@jwt_required()
@admin_required
def update_user_status(id):
    from bson import ObjectId
    data = request.get_json()
    new_status = data.get('status', '')
    
    if new_status not in ('active', 'pending', 'rejected', 'blocked'):
        return jsonify({'msg': 'Invalid status'}), 400
    
    user = User.find_by_id(id)
    if not user:
        return jsonify({'msg': 'User not found'}), 404
    
    User.update(id, {'status': new_status})
    updated = User.find_by_id(id)
    return jsonify({
        'msg': f'User status updated to {new_status}',
        'user': User.to_dict(updated)
    }), 200
