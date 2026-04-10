"""
Digital Sanjeevani — Flask Backend Entry Point
=============================================
Main application file that initializes all components:
- Flask app with CORS
- SQLite3 database (schema + seed)
- Firebase Authentication (or demo mode)
- All API route blueprints
- Swagger documentation
- Flask-SocketIO for real-time OPD
- Request logging middleware

Usage:
    python app.py
"""

import os
import sys
import logging
from datetime import datetime

from flask import Flask, jsonify, request, g
from flask_cors import CORS
from flask_socketio import SocketIO
from flasgger import Flasgger

from config import Config
from database.schema import init_db
from database.seed import seed_database

# ── Logging Setup ──
os.makedirs(Config.LOG_DIR, exist_ok=True)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(name)s: %(message)s',
    handlers=[
        logging.FileHandler(Config.LOG_FILE, encoding='utf-8'),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger('sanjeevani')


def create_app():
    """Application factory."""
    app = Flask(__name__)
    app.config.from_object(Config)

    # ── CORS ──
    CORS(app, resources={r"/api/*": {"origins": Config.CORS_ORIGINS}},
         supports_credentials=True)

    # ── Database ──
    init_db()
    seed_database()

    # ── Swagger ──
    from swagger.config import SWAGGER_TEMPLATE, SWAGGER_CONFIG
    Flasgger(app, template=SWAGGER_TEMPLATE, config=SWAGGER_CONFIG)

    # ── Register Blueprints ──
    from auth.routes import auth_bp
    from routes.home import home_bp
    from routes.nav import nav_bp
    from routes.symptoms import symptoms_bp
    from routes.asha import asha_bp
    from routes.patients import patients_bp
    from routes.sos import sos_bp
    from routes.scanner import scanner_bp
    from routes.booking import booking_bp
    from routes.appointments import appointments_bp
    from routes.blood_bank import blood_bank_bp
    from routes.opd import opd_bp
    from routes.telemedicine import telemedicine_bp
    from routes.reports import reports_bp
    from routes.profile import profile_bp
    from routes.fallback import fallback_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(home_bp)
    app.register_blueprint(nav_bp)
    app.register_blueprint(symptoms_bp)
    app.register_blueprint(asha_bp)
    app.register_blueprint(patients_bp)
    app.register_blueprint(sos_bp)
    app.register_blueprint(scanner_bp)
    app.register_blueprint(booking_bp)
    app.register_blueprint(appointments_bp)
    app.register_blueprint(blood_bank_bp)
    app.register_blueprint(opd_bp)
    app.register_blueprint(telemedicine_bp)
    app.register_blueprint(reports_bp)
    app.register_blueprint(profile_bp)
    app.register_blueprint(fallback_bp)

    # ── Request logging middleware ──
    @app.before_request
    def log_request():
        g.request_start = datetime.now()
        logger.debug(f"→ {request.method} {request.path}")

    @app.after_request
    def log_response(response):
        duration = (datetime.now() - g.request_start).total_seconds() * 1000
        logger.info(
            f"{'✅' if response.status_code < 400 else '❌'} "
            f"{request.method} {request.path} → {response.status_code} ({duration:.0f}ms)"
        )
        return response

    # ── Global error handlers ──
    @app.errorhandler(404)
    def handle_404(e):
        return jsonify({'error': 'Endpoint not found'}), 404

    @app.errorhandler(405)
    def handle_405(e):
        return jsonify({'error': 'Method not allowed'}), 405

    @app.errorhandler(500)
    def handle_500(e):
        logger.error(f"Internal server error: {e}")
        return jsonify({'error': 'Internal server error'}), 500

    # ── Health check ──
    @app.route('/api/health', methods=['GET'])
    def health():
        """
        Health check endpoint.
        ---
        tags:
          - Fallback
        responses:
          200:
            description: Server is healthy
        """
        return jsonify({
            'status': 'healthy',
            'service': 'Digital Sanjeevani Backend',
            'version': '1.0.0',
            'demo_mode': Config.DEMO_MODE,
            'timestamp': datetime.now().isoformat(),
        })

    # ── Root redirect ──
    @app.route('/', methods=['GET'])
    def root():
        return jsonify({
            'service': 'Digital Sanjeevani Backend API',
            'version': '1.0.0',
            'docs': '/apidocs/',
            'health': '/api/health',
            'demo_mode': Config.DEMO_MODE,
        })

    return app


# ── SocketIO Setup ──
app = create_app()
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='eventlet')

# Register OPD real-time events
from routes.opd import setup_socketio_events
opd_updater = setup_socketio_events(socketio)


if __name__ == '__main__':
    mode = "🔓 DEMO MODE" if Config.DEMO_MODE else "🔥 FIREBASE MODE"
    logger.info(f"""
╔══════════════════════════════════════════════════════════╗
║         🩺 Digital Sanjeevani Backend Starting           ║
║                                                          ║
║  Mode:     {mode:<44s} ║
║  Server:   http://localhost:5000                         ║
║  Swagger:  http://localhost:5000/apidocs/                ║
║  Health:   http://localhost:5000/api/health              ║
║                                                          ║
║  Demo accounts:                                          ║
║    patient@demo.com | asha@demo.com | doctor@demo.com    ║
╚══════════════════════════════════════════════════════════╝
""")
    socketio.run(app, host='0.0.0.0', port=5000, debug=True)
