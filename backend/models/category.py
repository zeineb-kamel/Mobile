from datetime import datetime


class Category:
    collection = 'categories'

    @classmethod
    def save(cls, data):
        from database import db
        data['created_at'] = datetime.utcnow()
        result = db[cls.collection].insert_one(data)
        return result.inserted_id

    @classmethod
    def delete(cls, category_id):
        from database import db
        from bson import ObjectId
        db[cls.collection].delete_one({'_id': ObjectId(category_id)})

    @classmethod
    def find_by_id(cls, category_id):
        from database import db
        from bson import ObjectId
        return db[cls.collection].find_one({'_id': ObjectId(category_id)})

    @classmethod
    def find_by_type(cls, category_type):
        from database import db
        return list(db[cls.collection].find({'type': category_type}))

    @classmethod
    def find_all(cls, filter_query=None):
        from database import db
        if filter_query is None:
            filter_query = {}
        return list(db[cls.collection].find(filter_query))

    @staticmethod
    def to_dict(category):
        if category is None:
            return None
        category['_id'] = str(category['_id'])
        if 'parent_id' in category and category['parent_id']:
            category['parent_id'] = str(category['parent_id'])
        if 'created_at' in category and hasattr(category['created_at'], 'isoformat'):
            category['created_at'] = category['created_at'].isoformat()
        return category
