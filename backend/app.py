from flask import Flask, jsonify
from sqlalchemy.exc import SQLAlchemyError

from config import Config
from extensions import db, migrate, cors
from routes import students_bp, predictions_bp, analytics_bp


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    db.init_app(app)
    migrate.init_app(app, db)
    cors.init_app(app, resources={r"/api/*": {"origins": "*"}})

    app.register_blueprint(students_bp)
    app.register_blueprint(predictions_bp)
    app.register_blueprint(analytics_bp)

    @app.route("/api/health", methods=["GET"])
    def health():
        return (
            jsonify(
                {
                    "success": True,
                    "message": "Student Performance Prediction API is running",
                    "data": {"status": "ok"},
                }
            ),
            200,
        )

    @app.errorhandler(404)
    def not_found(_err):
        return jsonify({"success": False, "error": "Resource not found."}), 404

    @app.errorhandler(405)
    def method_not_allowed(_err):
        return jsonify({"success": False, "error": "Method not allowed."}), 405

    @app.errorhandler(SQLAlchemyError)
    def handle_db_error(err):
        db.session.rollback()
        return jsonify({"success": False, "error": "Database error occurred.", "details": str(err)}), 500

    return app


if __name__ == "__main__":
    application = create_app()
    with application.app_context():
        db.create_all()
    application.run(host="127.0.0.1", port=5000, debug=True)
