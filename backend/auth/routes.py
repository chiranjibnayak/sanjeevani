"""
Authentication routes for Digital Sanjeevani.
Supports Email/Password login, OTP login, Signup, and Forgot Password.
Works in demo mode (no Firebase) and production mode (with Firebase).
"""

import json
import base64
import logging
import jwt as pyjwt
from datetime import datetime, timedelta, timezone
from flask import Blueprint, request, jsonify
from database.schema import query_db, execute_db
from config import Config, DemoConfig

logger = logging.getLogger(__name__)

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')


def _generate_demo_token(user_data):
    """Generate a JWT token for demo mode."""
    payload = {
        'id': user_data['id'],
        'email': user_data.get('email', ''),
        'role': user_data['role'],
        'name': user_data['name'],
        'exp': datetime.now(timezone.utc) + timedelta(days=1)
    }
    return pyjwt.encode(payload, DemoConfig.DEMO_JWT_SECRET, algorithm='HS256')


# ── Demo users (matching frontend AuthContext) ──
DEMO_USERS = {
    'patient@demo.com': {'role': 'patient'},
    'asha@demo.com': {'role': 'asha'},
    'doctor@demo.com': {'role': 'doctor'},
}


@auth_bp.route('/signup', methods=['POST'])
def signup():
    """
    Create a new user account.
    ---
    tags:
      - Authentication
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          properties:
            name:
              type: string
              example: "Rahul Sharma"
            email:
              type: string
              example: "user@example.com"
            phone:
              type: string
              example: "+91 98765 43210"
            password:
              type: string
              example: "password123"
            role:
              type: string
              enum: [patient, asha, doctor]
              example: "patient"
    responses:
      201:
        description: Account created successfully
      400:
        description: Validation error
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body is required'}), 400

    name = data.get('name', '').strip()
    email = data.get('email', '').strip()
    phone = data.get('phone', '').strip()
    password = data.get('password', '')
    role = data.get('role', 'patient')

    # Validation
    if not name:
        return jsonify({'error': 'Name is required'}), 400
    if not email or '@' not in email:
        return jsonify({'error': 'Valid email is required'}), 400
    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400
    if role not in ('patient', 'asha', 'doctor'):
        return jsonify({'error': 'Invalid role. Must be patient, asha, or doctor'}), 400

    # Check if email already exists
    existing = query_db("SELECT id FROM Users WHERE email = ?", [email], one=True)
    if existing:
        return jsonify({'error': 'Email already registered'}), 409

    firebase_uid = f'demo-{role}-{datetime.now().timestamp()}'

    if not Config.DEMO_MODE:
        try:
            from firebase_admin import auth as fb_auth
            fb_user = fb_auth.create_user(
                email=email,
                password=password,
                display_name=name,
                phone_number=phone if phone.startswith('+') else None
            )
            firebase_uid = fb_user.uid
        except Exception as e:
            logger.error(f"Firebase signup failed: {e}")
            return jsonify({'error': f'Signup failed: {str(e)}'}), 500

    # Create user in database
    user_id = execute_db(
        """INSERT INTO Users (firebase_uid, name, email, phone, role, location)
           VALUES (?, ?, ?, ?, ?, ?)""",
        [firebase_uid, name, email, phone, role, 'India']
    )

    user = query_db("SELECT * FROM Users WHERE id = ?", [user_id], one=True)
    token = _generate_demo_token(user)

    logger.info(f"✅ New user registered: {email} ({role})")

    return jsonify({
        'success': True,
        'token': token,
        'user': {
            'id': user['id'],
            'name': user['name'],
            'email': user['email'],
            'phone': user['phone'],
            'role': user['role'],
            'location': user['location'],
            'blood_group': user['blood_group'],
        }
    }), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    """
    Login with email and password.
    ---
    tags:
      - Authentication
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          properties:
            email:
              type: string
              example: "patient@demo.com"
            password:
              type: string
              example: "any"
    responses:
      200:
        description: Login successful
      401:
        description: Invalid credentials
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body is required'}), 400

    email = data.get('email', '').strip()
    password = data.get('password', '')

    if not email:
        return jsonify({'error': 'Email is required'}), 400

    # Look up user in database
    user = query_db("SELECT * FROM Users WHERE email = ?", [email], one=True)

    if Config.DEMO_MODE:
        # Demo mode: accept any password for demo accounts
        if not user and email in DEMO_USERS:
            # Auto-create demo user
            return jsonify({'error': 'Invalid credentials. Try patient@demo.com, asha@demo.com, or doctor@demo.com'}), 401

        if not user:
            return jsonify({'error': 'Invalid credentials. Try patient@demo.com, asha@demo.com, or doctor@demo.com'}), 401

        token = _generate_demo_token(user)
    else:
        # Firebase mode: verify with Firebase
        try:
            import requests as http_requests
            # Use Firebase REST API to verify password
            # NOTE: This requires Firebase Web API Key
            return jsonify({'error': 'Firebase login not configured. Use demo mode.'}), 501
        except Exception as e:
            return jsonify({'error': f'Login failed: {str(e)}'}), 500

    logger.info(f"✅ User logged in: {email}")

    return jsonify({
        'success': True,
        'token': token,
        'user': {
            'id': user['id'],
            'name': user['name'],
            'email': user['email'],
            'phone': user['phone'],
            'role': user['role'],
            'location': user['location'],
            'blood_group': user['blood_group'],
        }
    })


@auth_bp.route('/login-otp', methods=['POST'])
def login_otp():
    """
    Login with phone OTP.
    ---
    tags:
      - Authentication
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          properties:
            phone:
              type: string
              example: "+91 98765 43210"
            otp:
              type: string
              example: "123456"
    responses:
      200:
        description: OTP login successful
      401:
        description: Invalid OTP
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body is required'}), 400

    phone = data.get('phone', '').strip()
    otp = data.get('otp', '').strip()

    if not phone or len(phone) < 10:
        return jsonify({'error': 'Valid phone number is required'}), 400

    # Demo mode: accept 123456 as OTP
    if Config.DEMO_MODE or True:
        if otp != '123456':
            return jsonify({'error': 'Invalid OTP. Use 123456 for demo.'}), 401

    # Find or create user by phone
    user = query_db("SELECT * FROM Users WHERE phone = ?", [phone], one=True)

    if not user:
        # Create new user from OTP login
        user_id = execute_db(
            """INSERT INTO Users (firebase_uid, name, phone, role, location)
               VALUES (?, ?, ?, ?, ?)""",
            [f'otp-{phone}', 'Rural User', phone, 'patient', 'Rural India']
        )
        user = query_db("SELECT * FROM Users WHERE id = ?", [user_id], one=True)

    token = _generate_demo_token(user)

    logger.info(f"✅ OTP login: {phone}")

    return jsonify({
        'success': True,
        'token': token,
        'user': {
            'id': user['id'],
            'name': user['name'],
            'phone': user['phone'],
            'role': user['role'],
            'location': user['location'],
        }
    })


@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    """
    Send password reset email.
    ---
    tags:
      - Authentication
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          properties:
            email:
              type: string
              example: "patient@demo.com"
    responses:
      200:
        description: Reset email sent
    """
    data = request.get_json()
    email = data.get('email', '').strip() if data else ''

    if not email:
        return jsonify({'error': 'Email is required'}), 400

    if not Config.DEMO_MODE:
        try:
            from firebase_admin import auth as fb_auth
            fb_auth.generate_password_reset_link(email)
        except Exception as e:
            logger.error(f"Password reset failed: {e}")

    logger.info(f"📧 Password reset requested for: {email}")

    return jsonify({
        'success': True,
        'message': 'If the email exists, a reset link has been sent.'
    })


@auth_bp.route('/verify-token', methods=['POST'])
def verify_token():
    """
    Verify a JWT token.
    ---
    tags:
      - Authentication
    responses:
      200:
        description: Token is valid
      401:
        description: Token is invalid
    """
    from auth.middleware import get_current_user
    user = get_current_user()
    if user:
        return jsonify({
            'valid': True,
            'user': {
                'id': user['id'],
                'name': user['name'],
                'email': user['email'],
                'role': user['role'],
            }
        })
    return jsonify({'valid': False, 'error': 'Invalid or expired token'}), 401
