"""
Home page API — user profile, dashboard stats, and quick access data.
"""

import logging
from flask import Blueprint, jsonify, g
from auth.middleware import require_auth
from database.schema import query_db

logger = logging.getLogger(__name__)

home_bp = Blueprint('home', __name__, url_prefix='/api/home')


@home_bp.route('/profile', methods=['GET'])
@require_auth
def get_profile():
    """
    Get current user profile for home page.
    ---
    tags:
      - Home
    security:
      - Bearer: []
    responses:
      200:
        description: User profile data
    """
    user = g.current_user
    return jsonify({
        'id': user['id'],
        'name': user['name'],
        'email': user.get('email'),
        'phone': user.get('phone'),
        'role': user['role'],
        'blood_group': user.get('blood_group', 'O+'),
        'location': user.get('location', 'India'),
        'specialization': user.get('specialization'),
    })


@home_bp.route('/stats', methods=['GET'])
@require_auth
def get_stats():
    """
    Get platform statistics for home page.
    ---
    tags:
      - Home
    security:
      - Bearer: []
    responses:
      200:
        description: Platform stats
    """
    total_patients = query_db("SELECT COUNT(*) as count FROM Users WHERE role='patient'", one=True)
    total_asha = query_db("SELECT COUNT(*) as count FROM Users WHERE role='asha'", one=True)
    total_hospitals = query_db("SELECT COUNT(*) as count FROM Hospitals", one=True)

    return jsonify({
        'patients_served': f"{(total_patients['count'] if total_patients else 0) + 1000}+",
        'asha_workers': f"{(total_asha['count'] if total_asha else 0) + 50}+",
        'hospitals_connected': f"{(total_hospitals['count'] if total_hospitals else 0) + 200}+",
    })
