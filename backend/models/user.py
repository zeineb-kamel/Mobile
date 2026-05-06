from datetime import datetime


class User:
    collection = 'users'

    @classmethod
    def save(cls, data):
        from database import db
        data['created_at'] = datetime.utcnow()
        data['updated_at'] = datetime.utcnow()
        result = db[cls.collection].insert_one(data)
        return result.inserted_id

    @classmethod
    def update(cls, user_id, data):
        from database import db
        from bson import ObjectId
        data['updated_at'] = datetime.utcnow()
        db[cls.collection].update_one(
            {'_id': ObjectId(user_id)},
            {'$set': data}
        )

    @classmethod
    def find_by_id(cls, user_id):
        from database import db
        from bson import ObjectId
        return db[cls.collection].find_one({'_id': ObjectId(user_id)})

    @classmethod
    def find_by_email(cls, email):
        from database import db
        return db[cls.collection].find_one({'email': email})

    @classmethod
    def find_all(cls, filter_query=None):
        from database import db
        if filter_query is None:
            filter_query = {}
        return list(db[cls.collection].find(filter_query))

    @classmethod
    def count(cls, filter_query=None):
        from database import db
        if filter_query is None:
            filter_query = {}
        return db[cls.collection].count_documents(filter_query)

    @staticmethod
    def to_dict(user):
        if user is None:
            return None
        user['_id'] = str(user['_id'])
        if 'password_hash' in user:
            del user['password_hash']
        if 'created_at' in user and hasattr(user['created_at'], 'isoformat'):
            user['created_at'] = user['created_at'].isoformat()
        if 'updated_at' in user and hasattr(user['updated_at'], 'isoformat'):
            user['updated_at'] = user['updated_at'].isoformat()
        return user
