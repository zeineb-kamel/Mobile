from datetime import datetime


class Product:
    collection = 'products'

    @classmethod
    def save(cls, data):
        from database import db
        data['created_at'] = datetime.utcnow()
        data['updated_at'] = datetime.utcnow()
        result = db[cls.collection].insert_one(data)
        return result.inserted_id

    @classmethod
    def update(cls, product_id, data):
        from database import db
        from bson import ObjectId
        data['updated_at'] = datetime.utcnow()
        db[cls.collection].update_one(
            {'_id': ObjectId(product_id)},
            {'$set': data}
        )

    @classmethod
    def delete(cls, product_id):
        from database import db
        from bson import ObjectId
        db[cls.collection].delete_one({'_id': ObjectId(product_id)})

    @classmethod
    def find_by_id(cls, product_id):
        from database import db
        from bson import ObjectId
        return db[cls.collection].find_one({'_id': ObjectId(product_id)})

    @classmethod
    def find_by_seller(cls, seller_id):
        from database import db
        from bson import ObjectId
        return list(db[cls.collection].find({'seller_id': ObjectId(seller_id)}))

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
    def to_dict(product):
        if product is None:
            return None
        product['_id'] = str(product['_id'])
        product['seller_id'] = str(product['seller_id'])
        if 'created_at' in product and hasattr(product['created_at'], 'isoformat'):
            product['created_at'] = product['created_at'].isoformat()
        if 'updated_at' in product and hasattr(product['updated_at'], 'isoformat'):
            product['updated_at'] = product['updated_at'].isoformat()
        return product
