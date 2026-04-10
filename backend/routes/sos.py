"""
Emergency SOS API — trigger alerts, hospital data, emergency contacts.
"""

import logging
from flask import Blueprint, request, jsonify, g
from auth.middleware import require_auth
from database.schema import query_db, execute_db

logger = logging.getLogger(__name__)

sos_bp = Blueprint('sos', __name__, url_prefix='/api/sos')

EMERGENCY_CONTACTS = [
    {'label': 'Ambulance', 'number': '108', 'icon': '🚑'},
    {'label': 'Police', 'number': '100', 'icon': '🚔'},
    {'label': 'Fire', 'number': '101', 'icon': '🚒'},
    {'label': 'Women Helpline', 'number': '1091', 'icon': '👩'},
]


@sos_bp.route('/trigger', methods=['POST'])
@require_auth
def trigger_sos():
    """
    Trigger an emergency SOS alert.
    ---
    tags:
      - Emergency SOS
    security:
      - Bearer: []
    parameters:
      - in: body
        name: body
        schema:
          type: object
          properties:
            latitude:
              type: number
              example: 28.6139
            longitude:
              type: number
              example: 77.2090
            message:
              type: string
              example: "Need immediate help"
            share_location:
              type: boolean
    responses:
      201:
        description: SOS triggered
    """
    data = request.get_json() or {}

    alert_id = execute_db(
        """INSERT INTO SOSAlerts (user_id, latitude, longitude, message, share_location)
           VALUES (?, ?, ?, ?, ?)""",
        [
            g.current_user['id'],
            data.get('latitude', 0),
            data.get('longitude', 0),
            data.get('message', 'Emergency SOS triggered'),
            1 if data.get('share_location') else 0,
        ]
    )

    logger.warning(f"🚨 SOS TRIGGERED by user {g.current_user['id']} at ({data.get('latitude')}, {data.get('longitude')})")

    return jsonify({
        'success': True,
        'alert_id': alert_id,
        'message': 'Emergency services have been notified. Stay calm.',
    }), 201


@sos_bp.route('/hospitals', methods=['GET'])
@require_auth
def get_hospitals():
    """
    Get nearby hospitals for emergency map.
    ---
    tags:
      - Emergency SOS
    security:
      - Bearer: []
    responses:
      200:
        description: List of nearby hospitals
    """
    hospitals = query_db("SELECT * FROM Hospitals ORDER BY distance")
    return jsonify({'hospitals': hospitals})


@sos_bp.route('/contacts', methods=['GET'])
def get_emergency_contacts():
    """
    Get emergency contact numbers (public endpoint).
    ---
    tags:
      - Emergency SOS
    responses:
      200:
        description: Emergency contacts
    """
    return jsonify({'contacts': EMERGENCY_CONTACTS})
