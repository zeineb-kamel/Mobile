import os
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from config import Config
from database import init_db

# Initialize extensions
jwt = JWTManager()


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Ensure upload directory exists
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

    app.config['UPLOAD_FOLDER_PATH'] = app.config['UPLOAD_FOLDER']

    # Initialize MongoDB connection
    init_db(app)

    jwt.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # ---- Blueprints ----
    from routes.auth import auth_bp
    from routes.profiles import profiles_bp
    from routes.gigs import gigs_bp
    from routes.offers import offers_bp
    from routes.proposals import proposals_bp
    from routes.messages import messages_bp
    from routes.store import store_bp
    from routes.categories import categories_bp
    from routes.admin import admin_bp
    from routes.orders import orders_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(profiles_bp)
    app.register_blueprint(gigs_bp)
    app.register_blueprint(offers_bp)
    app.register_blueprint(proposals_bp)
    app.register_blueprint(messages_bp)
    app.register_blueprint(store_bp)
    app.register_blueprint(categories_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(orders_bp)

    # ---- Serve uploads statically ----
    @app.route('/uploads/<filename>')
    def uploaded_file(filename):
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

    # ---- Error handlers ----
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'msg': 'Resource not found'}), 404

    @app.errorhandler(401)
    def unauthorized(error):
        return jsonify({'msg': 'Unauthorized'}), 401

    @app.errorhandler(403)
    def forbidden(error):
        return jsonify({'msg': 'Forbidden'}), 403

    @app.errorhandler(500)
    def server_error(error):
        return jsonify({'msg': 'Internal server error'}), 500

    # ---- JWT error handlers ----
    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({'msg': 'Token has expired'}), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        return jsonify({'msg': 'Invalid token'}), 401

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return jsonify({'msg': 'Authorization token is missing'}), 401

    return app
