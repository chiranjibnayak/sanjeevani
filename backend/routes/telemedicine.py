"""
Telemedicine API — available doctors, consultation history.
"""

import logging
from flask import Blueprint, jsonify, g
from auth.middleware import require_auth
from database.schema import query_db

logger = logging.getLogger(__name__)

telemedicine_bp = Blueprint('telemedicine', __name__, url_prefix='/api/telemedicine')


@telemedicine_bp.route('/doctors', methods=['GET'])
@require_auth
def get_doctors():
    """
    Get available doctors for video consultation.
    ---
    tags:
      - Telemedicine
    security:
      - Bearer: []
    responses:
      200:
        description: List of doctors
    """
    doctors = query_db("SELECT * FROM Doctors ORDER BY online DESC, rating DESC")
    return jsonify({'doctors': doctors})


@telemedicine_bp.route('/history', methods=['GET'])
@require_auth
def get_consultation_history():
    """
    Get consultation history for the current user.
    ---
    tags:
      - Telemedicine
    security:
      - Bearer: []
    responses:
      200:
        description: Consultation history
    """
    consultations = query_db(
        "SELECT * FROM Consultations WHERE user_id = ? ORDER BY date DESC",
        [g.current_user['id']]
    )
    return jsonify({'consultations': consultations})
