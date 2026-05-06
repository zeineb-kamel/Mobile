from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from database import db
from models.category import Category
from middleware.auth import admin_required, get_current_user

categories_bp = Blueprint('categories', __name__, url_prefix='/api/categories')


@categories_bp.route('', methods=['GET'])
def list_categories():
    category_type = request.args.get('type', '')
    if category_type:
        categories = Category.find_by_type(category_type)
    else:
        categories = Category.find_all()

    return jsonify({'categories': [Category.to_dict(c) for c in categories]}), 200


@categories_bp.route('', methods=['POST'])
@jwt_required()
@admin_required
def create_category():
    data = request.get_json()
    if not data:
        return jsonify({'msg': 'No input data provided'}), 400

    name = data.get('name', '').strip()
    category_type = data.get('type', 'gig')

    if not name:
        return jsonify({'msg': 'Category name is required'}), 400

    if category_type not in ('gig', 'product'):
        return jsonify({'msg': 'Type must be gig or product'}), 400

    # Check for duplicate
    existing = db.categories.find_one({'name': name})
    if existing:
        return jsonify({'msg': 'Category already exists'}), 400

    category_data = {
        'name': name,
        'type': category_type
    }
    if 'parent_id' in data and data['parent_id']:
        category_data['parent_id'] = data['parent_id']

    category_id = Category.save(category_data)
    category = Category.find_by_id(category_id)
    return jsonify({
        'msg': 'Category created successfully',
        'category': Category.to_dict(category)
    }), 201


@categories_bp.route('/<id>', methods=['DELETE'])
@jwt_required()
@admin_required
def delete_category(id):
    category = Category.find_by_id(id)
    if not category:
        return jsonify({'msg': 'Category not found'}), 404

    Category.delete(id)
    return jsonify({'msg': 'Category deleted successfully'}), 200
