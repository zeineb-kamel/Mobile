from datetime import datetime


class Message:
    collection = 'messages'

    @classmethod
    def save(cls, data):
        from database import db
        data['created_at'] = datetime.utcnow()
        data['read'] = False
        result = db[cls.collection].insert_one(data)
        return result.inserted_id

    @classmethod
    def find_by_id(cls, message_id):
        from database import db
        from bson import ObjectId
        return db[cls.collection].find_one({'_id': ObjectId(message_id)})

    @classmethod
    def get_conversation(cls, user1_id, user2_id, limit=50):
        from database import db
        from bson import ObjectId
        u1 = ObjectId(user1_id)
        u2 = ObjectId(user2_id)
        return list(db[cls.collection].find({
            '$or': [
                {'sender_id': u1, 'receiver_id': u2},
                {'sender_id': u2, 'receiver_id': u1}
            ]
        }).sort('created_at', 1).limit(limit))

    @classmethod
    def get_user_conversations(cls, user_id):
        from database import db
        from bson import ObjectId
        uid = ObjectId(user_id)
        return list(db[cls.collection].aggregate([
            {
                '$match': {
                    '$or': [
                        {'sender_id': uid},
                        {'receiver_id': uid}
                    ]
                }
            },
            {'$sort': {'created_at': -1}},
            {
                '$group': {
                    '_id': {
                        '$cond': [
                            {'$eq': ['$sender_id', uid]},
                            '$receiver_id',
                            '$sender_id'
                        ]
                    },
                    'last_message': {'$first': '$$ROOT'},
                    'unread_count': {
                        '$sum': {
                            '$cond': [
                                {'$and': [
                                    {'$eq': ['$receiver_id', uid]},
                                    {'$eq': ['$read', False]}
                                ]},
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            {'$sort': {'last_message.created_at': -1}}
        ]))

    @classmethod
    def mark_as_read(cls, message_id):
        from database import db
        from bson import ObjectId
        db[cls.collection].update_one(
            {'_id': ObjectId(message_id)},
            {'$set': {'read': True}}
        )

    @classmethod
    def mark_conversation_read(cls, sender_id, receiver_id):
        from database import db
        from bson import ObjectId
        db[cls.collection].update_many(
            {'sender_id': ObjectId(sender_id), 'receiver_id': ObjectId(receiver_id), 'read': False},
            {'$set': {'read': True}}
        )

    @staticmethod
    def to_dict(message):
        if message is None:
            return None
        message['_id'] = str(message['_id'])
        message['sender_id'] = str(message['sender_id'])
        message['receiver_id'] = str(message['receiver_id'])
        if 'offer_id' in message and message['offer_id']:
            message['offer_id'] = str(message['offer_id'])
        if 'created_at' in message and hasattr(message['created_at'], 'isoformat'):
            message['created_at'] = message['created_at'].isoformat()
        return message
