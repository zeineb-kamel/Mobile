from datetime import datetime


class Order:
    collection = 'orders'

    @classmethod
    def save(cls, data):
        from database import db
        data['purchased_at'] = datetime.utcnow()
        result = db[cls.collection].insert_one(data)
        return result.inserted_id

    @classmethod
    def find_by_id(cls, order_id):
        from database import db
        from bson import ObjectId
        return db[cls.collection].find_one({'_id': ObjectId(order_id)})

    @classmethod
    def find_by_buyer(cls, buyer_id):
        from database import db
        from bson import ObjectId
        return list(db[cls.collection].find({'buyer_id': ObjectId(buyer_id)}))

    @classmethod
    def find_by_token(cls, token):
        from database import db
        return db[cls.collection].find_one({'download_token': token})

    @classmethod
    def find_by_product_and_buyer(cls, product_id, buyer_id):
        from database import db
        from bson import ObjectId
        return db[cls.collection].find_one({
            'product_id': ObjectId(product_id),
            'buyer_id': ObjectId(buyer_id)
        })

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
    def to_dict(order):
        if order is None:
            return None
        order['_id'] = str(order['_id'])
        order['buyer_id'] = str(order['buyer_id'])
        order['product_id'] = str(order['product_id'])
        if 'purchased_at' in order and hasattr(order['purchased_at'], 'isoformat'):
            order['purchased_at'] = order['purchased_at'].isoformat()
        return order
