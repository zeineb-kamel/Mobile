from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from bson import ObjectId
from database import db
from models.order import Order
from models.product import Product
from models.user import User
from middleware.auth import get_current_user

orders_bp = Blueprint('orders', __name__, url_prefix='/api/orders')


@orders_bp.route('/mine', methods=['GET'])
@jwt_required()
def list_my_orders():
    current_user = get_current_user()
    if not current_user:
        return jsonify({'msg': 'User not found'}), 404

    orders = Order.find_by_buyer(str(current_user['_id']))
    result = []
    for order in orders:
        o = Order.to_dict(order)
        product = Product.find_by_id(order['product_id'])
        if product:
            o['product'] = Product.to_dict(product)
            o['product_name'] = product.get('title', 'Product')
        result.append(o)

    return jsonify({'orders': result}), 200
