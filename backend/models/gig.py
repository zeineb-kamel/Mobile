from datetime import datetime


class Gig:
    collection = 'gigs'

    @classmethod
    def save(cls, data):
        from database import db
        data['created_at'] = datetime.utcnow()
        data['updated_at'] = datetime.utcnow()
        result = db[cls.collection].insert_one(data)
        return result.inserted_id

    @classmethod
    def update(cls, gig_id, data):
        from database import db
        from bson import ObjectId
        data['updated_at'] = datetime.utcnow()
        db[cls.collection].update_one(
            {'_id': ObjectId(gig_id)},
            {'$set': data}
        )

    @classmethod
    def delete(cls, gig_id):
        from database import db
        from bson import ObjectId
        db[cls.collection].delete_one({'_id': ObjectId(gig_id)})

    @classmethod
    def find_by_id(cls, gig_id):
        from database import db
        from bson import ObjectId
        return db[cls.collection].find_one({'_id': ObjectId(gig_id)})

    @classmethod
    def find_by_freelancer(cls, freelancer_id):
        from database import db
        from bson import ObjectId
        return list(db[cls.collection].find({'freelancer_id': ObjectId(freelancer_id)}))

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
    def to_dict(gig):
        if gig is None:
            return None
        gig['_id'] = str(gig['_id'])
        gig['freelancer_id'] = str(gig['freelancer_id'])
        if 'created_at' in gig and hasattr(gig['created_at'], 'isoformat'):
            gig['created_at'] = gig['created_at'].isoformat()
        if 'updated_at' in gig and hasattr(gig['updated_at'], 'isoformat'):
            gig['updated_at'] = gig['updated_at'].isoformat()
        return gig
