from flask import Blueprint, request, jsonify, send_from_directory
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from database import db
from models.product import Product
from models.order import Order
from models.user import User
from utils.helpers import save_file, generate_download_token
from middleware.auth import admin_required, get_current_user

store_bp = Blueprint('store', __name__, url_prefix='/api/products')


@store_bp.route('', methods=['GET'])
def list_products():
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

    products = Product.find_all(query, sort=[('created_at', -1)])

    result = []
    for prod in products:
        p = Product.to_dict(prod)
        seller = User.find_by_id(prod['seller_id'])
        if seller:
            p['seller'] = User.to_dict(seller)
        result.append(p)

    return jsonify({'products': result}), 200


@store_bp.route('/mine', methods=['GET'])
@jwt_required()
def list_my_products():
    current_user = get_current_user()
    if not current_user:
        return jsonify({'msg': 'User not found'}), 404
    products = Product.find_by_seller(str(current_user['_id']))
    result = []
    for product in products:
        p = Product.to_dict(product)
        seller = User.find_by_id(product['seller_id'])
        if seller:
            p['seller'] = User.to_dict(seller)
        result.append(p)
    return jsonify({'products': result}), 200


@store_bp.route('/<id>', methods=['GET'])
def get_product(id):
    product = Product.find_by_id(id)
    if not product:
        return jsonify({'msg': 'Product not found'}), 404

    result = Product.to_dict(product)
    seller = User.find_by_id(product['seller_id'])
    if seller:
        result['seller'] = User.to_dict(seller)
    return jsonify({'product': result}), 200


@store_bp.route('', methods=['POST'])
@jwt_required()
def create_product():
    current_user = get_current_user()
    data = request.form.to_dict() if request.form else request.get_json()
    file = request.files.get('file') if request.files else None

    if isinstance(data, dict) and data:
        title = data.get('title', '').strip()
        description = data.get('description', '').strip()
        price = data.get('price')
        license_type = data.get('license_type', 'standard')
        version = data.get('version', '1.0')
        tags_raw = data.get('tags', '[]')

        if isinstance(tags_raw, str):
            import json
            try:
                tags = json.loads(tags_raw) if tags_raw.startswith('[') else [t.strip() for t in tags_raw.split(',') if t.strip()]
            except (json.JSONDecodeError, TypeError):
                tags = []
        else:
            tags = tags_raw if isinstance(tags_raw, list) else []

        if not title or not description or price is None:
            return jsonify({'msg': 'Title, description and price are required'}), 400

        try:
            price = float(price)
        except (TypeError, ValueError):
            return jsonify({'msg': 'Price must be a valid number'}), 400

        file_url = ''
        if file:
            saved_name = save_file(file)
            if saved_name:
                file_url = f'/uploads/{saved_name}'

        product_data = {
            'seller_id': ObjectId(str(current_user['_id'])),
            'title': title,
            'description': description,
            'price': price,
            'version': version,
            'license_type': license_type,
            'tags': tags,
            'file_url': file_url,
            'status': 'pending'
        }

        product_id = Product.save(product_data)
        product = Product.find_by_id(product_id)
        return jsonify({
            'msg': 'Product created successfully, pending approval',
            'product': Product.to_dict(product)
        }), 201

    return jsonify({'msg': 'No input data provided'}), 400


@store_bp.route('/<id>', methods=['PUT'])
@jwt_required()
def update_product(id):
    current_user = get_current_user()
    product = Product.find_by_id(id)
    if not product:
        return jsonify({'msg': 'Product not found'}), 404

    if str(product['seller_id']) != str(current_user['_id']) and current_user.get('role') != 'admin':
        return jsonify({'msg': 'Not authorized to update this product'}), 403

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
    if 'version' in data:
        update_data['version'] = data['version']
    if 'license_type' in data:
        update_data['license_type'] = data['license_type']
    if 'tags' in data:
        update_data['tags'] = data['tags'] if isinstance(data['tags'], list) else []
    if 'file_url' in data:
        update_data['file_url'] = data['file_url']

    Product.update(id, update_data)
    updated_product = Product.find_by_id(id)
    return jsonify({
        'msg': 'Product updated successfully',
        'product': Product.to_dict(updated_product)
    }), 200


@store_bp.route('/<id>', methods=['DELETE'])
@jwt_required()
def delete_product(id):
    current_user = get_current_user()
    product = Product.find_by_id(id)
    if not product:
        return jsonify({'msg': 'Product not found'}), 404

    if str(product['seller_id']) != str(current_user['_id']) and current_user.get('role') != 'admin':
        return jsonify({'msg': 'Not authorized to delete this product'}), 403

    Product.delete(id)
    return jsonify({'msg': 'Product deleted successfully'}), 200


@store_bp.route('/<id>/validate', methods=['PUT'])
@jwt_required()
@admin_required
def validate_product(id):
    data = request.get_json()
    product = Product.find_by_id(id)
    if not product:
        return jsonify({'msg': 'Product not found'}), 404

    new_status = data.get('status', 'approved')
    if new_status not in ('approved', 'rejected'):
        return jsonify({'msg': 'Invalid status. Use approved or rejected.'}), 400

    Product.update(id, {'status': new_status})
    updated_product = Product.find_by_id(id)
    return jsonify({
        'msg': f'Product {new_status} successfully',
        'product': Product.to_dict(updated_product)
    }), 200


@store_bp.route('/<id>/purchase', methods=['POST'])
@jwt_required()
def purchase_product(id):
    current_user = get_current_user()
    product = Product.find_by_id(id)
    if not product:
        return jsonify({'msg': 'Product not found'}), 404

    if product.get('status') != 'approved':
        return jsonify({'msg': 'Product is not available for purchase'}), 400

    if str(product['seller_id']) == str(current_user['_id']):
        return jsonify({'msg': 'You cannot purchase your own product'}), 400

    # Check if already purchased
    existing = Order.find_by_product_and_buyer(id, str(current_user['_id']))
    if existing:
        return jsonify({
            'msg': 'Already purchased',
            'download_token': existing['download_token'],
            'order': Order.to_dict(existing)
        }), 200

    token = generate_download_token()
    order_data = {
        'buyer_id': ObjectId(str(current_user['_id'])),
        'product_id': ObjectId(id),
        'amount': product['price'],
        'download_token': token
    }

    order_id = Order.save(order_data)
    order = Order.find_by_id(order_id)
    return jsonify({
        'msg': 'Purchase successful',
        'order': Order.to_dict(order)
    }), 201


@store_bp.route('/download/<token>', methods=['GET'])
def download_product(token):
    order = Order.find_by_token(token)
    if not order:
        return jsonify({'msg': 'Invalid download token'}), 404

    product = Product.find_by_id(order['product_id'])
    if not product:
        return jsonify({'msg': 'Product not found'}), 404

    file_url = product.get('file_url', '')
    if not file_url:
        return jsonify({'msg': 'No file available for this product'}), 404

    # Extract filename from url path
    filename = file_url.replace('/uploads/', '')
    from flask import current_app
    upload_dir = current_app.config.get('UPLOAD_FOLDER', 'uploads')
    return send_from_directory(upload_dir, filename, as_attachment=True)
