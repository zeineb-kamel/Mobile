from datetime import datetime


class Proposal:
    collection = 'proposals'

    @classmethod
    def save(cls, data):
        from database import db
        data['created_at'] = datetime.utcnow()
        result = db[cls.collection].insert_one(data)
        return result.inserted_id

    @classmethod
    def update(cls, proposal_id, data):
        from database import db
        from bson import ObjectId
        db[cls.collection].update_one(
            {'_id': ObjectId(proposal_id)},
            {'$set': data}
        )

    @classmethod
    def find_by_id(cls, proposal_id):
        from database import db
        from bson import ObjectId
        return db[cls.collection].find_one({'_id': ObjectId(proposal_id)})

    @classmethod
    def find_by_offer(cls, offer_id):
        from database import db
        from bson import ObjectId
        return list(db[cls.collection].find({'offer_id': ObjectId(offer_id)}))

    @classmethod
    def find_by_freelancer(cls, freelancer_id):
        from database import db
        from bson import ObjectId
        return list(db[cls.collection].find({'freelancer_id': ObjectId(freelancer_id)}))

    @classmethod
    def find_all(cls, filter_query=None):
        from database import db
        if filter_query is None:
            filter_query = {}
        return list(db[cls.collection].find(filter_query))

    @staticmethod
    def to_dict(proposal):
        if proposal is None:
            return None
        proposal['_id'] = str(proposal['_id'])
        proposal['freelancer_id'] = str(proposal['freelancer_id'])
        proposal['offer_id'] = str(proposal['offer_id'])
        if 'created_at' in proposal and hasattr(proposal['created_at'], 'isoformat'):
            proposal['created_at'] = proposal['created_at'].isoformat()
        return proposal
