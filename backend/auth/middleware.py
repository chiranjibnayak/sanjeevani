"""
Authentication middleware for Digital Sanjeevani.
Supports both Firebase JWT verification and demo mode.
"""

import functools
import json
import logging
import jwt as pyjwt
from flask import request, g, jsonify
from config import Config

logger = logging.getLogger(__name__)

# Firebase Admin SDK (lazy import)
_firebase_app = None


def _init_firebase():
    """Initialize Firebase Admin SDK if config exists."""
    global _firebase_app
    if _firebase_app is not None:
        return True
    if Config.DEMO_MODE:
        logger.info("🔓 Running in DEMO MODE — Firebase auth disabled")
        return False
    try:
        import firebase_admin
        from firebase_admin import credentials
        cred = credentials.Certificate(Config.FIREBASE_CONFIG_PATH)
        _firebase_app = firebase_admin.initialize_app(cred)
        logger.info("🔥 Firebase Admin SDK initialized successfully")
        return True
    except Exception as e:
        logger.warning(f"⚠️ Firebase init failed, falling back to demo mode: {e}")
        return False


def _verify_demo_token(token):
    """Verify a demo JWT token (matches frontend's btoa-based tokens)."""
    try:
        # If it's a structural JWT (like Firebase), decode unverified in DEMO MODE
        payload = pyjwt.decode(token, options={"verify_signature": False})
        return payload
    except Exception:
        pass

    # Try base64 decode (frontend uses btoa)
    try:
        import base64
        decoded = base64.b64decode(token + '==').decode('utf-8')
        payload = json.loads(decoded)
        return payload
    except Exception:
        pass

    return None


def _verify_firebase_token(token):
    """Verify a Firebase ID token."""
    try:
        from firebase_admin import auth
        decoded = auth.verify_id_token(token)
        return decoded
    except Exception as e:
        logger.error(f"Firebase token verification failed: {e}")
        return None


def get_current_user():
    """Extract and verify the current user from the request."""
    auth_header = request.headers.get('Authorization', '')

    if not auth_header.startswith('Bearer '):
        return None

    token = auth_header.split('Bearer ')[1].strip()

    if not token:
        return None

    # Try Firebase first, then demo
    firebase_ready = _init_firebase()

    if firebase_ready:
        payload = _verify_firebase_token(token)
    else:
        payload = _verify_demo_token(token)

    if payload:
        # Look up user in database
        from database.schema import query_db, execute_db
        user = None
        fid = payload.get('uid') or payload.get('user_id')

        if fid:
            user = query_db("SELECT * FROM Users WHERE firebase_uid = ?", [fid], one=True)
            if not user and payload.get('email'):
                user = query_db("SELECT * FROM Users WHERE email = ?", [payload['email']], one=True)
                
            # Auto-register new Firebase login
            if not user:
                name = payload.get('name') or payload.get('email', '').split('@')[0] or 'Mobile User'
                phone = payload.get('phone_number', '')
                execute_db(
                    "INSERT INTO Users (firebase_uid, name, email, phone, role) VALUES (?, ?, ?, ?, ?)",
                    [fid, payload.get('email', ''), phone, 'patient']
                )
                user = query_db("SELECT * FROM Users WHERE firebase_uid = ?", [fid], one=True)
        elif 'id' in payload:
            user = query_db("SELECT * FROM Users WHERE id = ?", [payload['id']], one=True)
        elif 'email' in payload:
            user = query_db("SELECT * FROM Users WHERE email = ?", [payload['email']], one=True)

        return user

    return None


def require_auth(f):
    """Decorator to require authentication on a route."""
    @functools.wraps(f)
    def decorated(*args, **kwargs):
        user = get_current_user()
        if not user:
            return jsonify({'error': 'Authentication required. Please log in.'}), 401
        g.current_user = user
        return f(*args, **kwargs)
    return decorated


def require_role(*roles):
    """Decorator to require specific roles. Use after @require_auth."""
    def decorator(f):
        @functools.wraps(f)
        def decorated(*args, **kwargs):
            user = getattr(g, 'current_user', None)
            if not user:
                return jsonify({'error': 'Authentication required.'}), 401
            if user['role'] not in roles:
                return jsonify({
                    'error': f'Access denied. Required role: {", ".join(roles)}'
                }), 403
            return f(*args, **kwargs)
        return decorated
    return decorator
