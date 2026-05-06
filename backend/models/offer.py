from datetime import datetime


class Offer:
    collection = 'offers'

    @classmethod
    def save(cls, data):
        from database import db
        data['created_at'] = datetime.utcnow()
        data['updated_at'] = datetime.utcnow()
        result = db[cls.collection].insert_one(data)
        return result.inserted_id

    @classmethod
    def update(cls, offer_id, data):
        from database import db
        from bson import ObjectId
        data['updated_at'] = datetime.utcnow()
        db[cls.collection].update_one(
            {'_id': ObjectId(offer_id)},
            {'$set': data}
        )

    @classmethod
    def delete(cls, offer_id):
        from database import db
        from bson import ObjectId
        db[cls.collection].delete_one({'_id': ObjectId(offer_id)})

    @classmethod
    def find_by_id(cls, offer_id):
        from database import db
        from bson import ObjectId
        return db[cls.collection].find_one({'_id': ObjectId(offer_id)})

    @classmethod
    def find_all(cls, filter_query=None, sort=None):
        from database import db
        if filter_query is None:
            filter_query = {}
        cursor = db[cls.collection].find(filter_query)
        if sort:
            cursor = cursor.sort(sort)
        return list(cursor)

    @classmethod
    def count(cls, filter_query=None):
        from database import db
        if filter_query is None:
            filter_query = {}
        return db[cls.collection].count_documents(filter_query)

    @staticmethod
    def to_dict(offer):
        if offer is None:
            return None
        offer['_id'] = str(offer['_id'])
        offer['client_id'] = str(offer['client_id'])
        if 'created_at' in offer and hasattr(offer['created_at'], 'isoformat'):
            offer['created_at'] = offer['created_at'].isoformat()
        if 'updated_at' in offer and hasattr(offer['updated_at'], 'isoformat'):
            offer['updated_at'] = offer['updated_at'].isoformat()
        return offer
