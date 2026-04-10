"""
Configuration for the Digital Sanjeevani Backend.
Supports demo mode (no Firebase) and production mode (with Firebase).
"""

import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    """Base configuration."""
    SECRET_KEY = os.getenv('SECRET_KEY', 'sanjeevani-dev-secret-key-2026')
    DATABASE_PATH = os.path.join(os.path.dirname(__file__), 'database', 'sanjeevani.db')
    FIREBASE_CONFIG_PATH = os.path.join(os.path.dirname(__file__), 'firebase_config.json')
    DEMO_MODE = not os.path.exists(
        os.path.join(os.path.dirname(__file__), 'firebase_config.json')
    )

    # CORS settings
    CORS_ORIGINS = os.getenv('CORS_ORIGINS', 'http://localhost:5173,http://localhost:3000').split(',')

    # Logging
    LOG_DIR = os.path.join(os.path.dirname(__file__), 'logs')
    LOG_FILE = os.path.join(LOG_DIR, 'app.log')

    # Swagger
    SWAGGER = {
        'title': 'Digital Sanjeevani API',
        'version': '1.0.0',
        'description': 'RESTful APIs for the Digital Sanjeevani healthcare platform',
        'termsOfService': '',
        'uiversion': 3,
        'specs_route': '/apidocs/',
    }


class DemoConfig(Config):
    """Demo mode — no Firebase required."""
    DEMO_MODE = True
    DEMO_JWT_SECRET = 'sanjeevani-demo-jwt-secret'


class ProductionConfig(Config):
    """Production mode — Firebase required."""
    DEMO_MODE = False
