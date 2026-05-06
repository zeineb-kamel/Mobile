from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from database import db
from models.message import Message
from models.user import User
from middleware.auth import jwt_required as auth_jwt_required, get_current_user

messages_bp = Blueprint('messages', __name__, url_prefix='/api')


@messages_bp.route('/conversations', methods=['GET'])
@jwt_required()
def list_conversations():
    current_user = get_current_user()
    if not current_user:
        return jsonify({'msg': 'User not found'}), 404

    conversations = Message.get_user_conversations(str(current_user['_id']))

    result = []
    for conv in conversations:
        other_user_id = str(conv['_id'])
        other_user = User.find_by_id(other_user_id)
        if not other_user:
            continue

        last_msg = conv['last_message']
        if '_id' in last_msg:
            last_msg['_id'] = str(last_msg['_id'])
        if 'sender_id' in last_msg:
            last_msg['sender_id'] = str(last_msg['sender_id'])
        if 'receiver_id' in last_msg:
            last_msg['receiver_id'] = str(last_msg['receiver_id'])

        result.append({
            'user': User.to_dict(other_user),
            'last_message': last_msg,
            'unread_count': conv.get('unread_count', 0)
        })

    return jsonify({'conversations': result}), 200


@messages_bp.route('/messages/<user_id>', methods=['GET'])
@jwt_required()
def get_messages(user_id):
    current_user = get_current_user()
    if not current_user:
        return jsonify({'msg': 'User not found'}), 404

    messages = Message.get_conversation(str(current_user['_id']), user_id)
    return jsonify({
        'messages': [Message.to_dict(m) for m in messages]
    }), 200


@messages_bp.route('/messages', methods=['POST'])
@jwt_required()
def send_message():
    current_user = get_current_user()
    data = request.get_json()
    if not data:
        return jsonify({'msg': 'No input data provided'}), 400

    receiver_id = data.get('receiver_id', '')
    content = data.get('content', '').strip()

    if not receiver_id or not content:
        return jsonify({'msg': 'receiver_id and content are required'}), 400

    # Verify receiver exists
    receiver = User.find_by_id(receiver_id)
    if not receiver:
        return jsonify({'msg': 'Receiver not found'}), 404

    message_data = {
        'sender_id': ObjectId(str(current_user['_id'])),
        'receiver_id': ObjectId(receiver_id),
        'content': content,
        'read': False
    }

    if 'offer_id' in data and data['offer_id']:
        message_data['offer_id'] = ObjectId(data['offer_id'])

    message_id = Message.save(message_data)
    message = Message.find_by_id(message_id)
    return jsonify({
        'msg': 'Message sent successfully',
        'message': Message.to_dict(message)
    }), 201


@messages_bp.route('/messages/<id>/read', methods=['PUT'])
@jwt_required()
def mark_read(id):
    current_user = get_current_user()
    if not current_user:
        return jsonify({'msg': 'User not found'}), 404

    message = Message.find_by_id(id)
    if not message:
        return jsonify({'msg': 'Message not found'}), 404

    # Only the receiver can mark as read
    if str(message['receiver_id']) != str(current_user['_id']):
        return jsonify({'msg': 'Not authorized'}), 403

    Message.mark_as_read(id)
    return jsonify({'msg': 'Message marked as read'}), 200
