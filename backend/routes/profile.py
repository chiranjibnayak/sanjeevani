"""
Profile API — user profile CRUD.
"""

import logging
from flask import Blueprint, request, jsonify, g
from auth.middleware import require_auth
from database.schema import query_db, execute_db

logger = logging.getLogger(__name__)

profile_bp = Blueprint('profile', __name__, url_prefix='/api/profile')


@profile_bp.route('', methods=['GET'])
@require_auth
def get_profile():
    """
    Get full user profile.
    ---
    tags:
      - Profile
    security:
      - Bearer: []
    responses:
      200:
        description: User profile
    """
    user = g.current_user

    # Get stats
    appointments_count = query_db(
        "SELECT COUNT(*) as count FROM Bookings WHERE user_id = ?",
        [user['id']], one=True
    )
    reports_count = query_db(
        "SELECT COUNT(*) as count FROM HealthReports WHERE user_id = ?",
        [user['id']], one=True
    )

    # Recent activity
    recent_bookings = query_db(
        "SELECT * FROM Bookings WHERE user_id = ? ORDER BY created_at DESC LIMIT 4",
        [user['id']]
    )
    activities = []
    for b in recent_bookings:
        if b['status'] == 'confirmed':
            activities.append({
                'text': f"Booked appointment with {b['doctor']}",
                'date': b['date'],
                'color': '#1565C0'
            })
        elif b['status'] == 'completed':
            activities.append({
                'text': f"OPD visit completed at {b['hospital']}",
                'date': b['date'],
                'color': '#6A1B9A'
            })

    recent_symptoms = query_db(
        "SELECT * FROM Symptoms WHERE user_id = ? ORDER BY created_at DESC LIMIT 2",
        [user['id']]
    )
    for s in recent_symptoms:
        activities.append({
            'text': f"Symptom logged: {s['name']}",
            'date': s.get('date', ''),
            'color': '#EF6C00'
        })

    return jsonify({
        'user': {
            'id': user['id'],
            'name': user['name'],
            'email': user.get('email'),
            'phone': user.get('phone'),
            'role': user['role'],
            'blood_group': user.get('blood_group', 'O+'),
            'location': user.get('location', 'India'),
            'specialization': user.get('specialization'),
        },
        'stats': {
            'appointments': appointments_count['count'] if appointments_count else 0,
            'reports': reports_count['count'] if reports_count else 0,
            'prescriptions': 3,
        },
        'activities': sorted(activities, key=lambda a: a.get('date', ''), reverse=True)[:4],
        'medical': {
            'allergies': ['Penicillin', 'Dust'],
            'conditions': [
                {'name': 'Diabetes Type 2', 'since': '2020', 'status': 'Monitoring'},
                {'name': 'Hypertension', 'since': '2021', 'status': 'Controlled'},
            ],
            'medications': [
                {'name': 'Metformin 500mg', 'dose': '1 tablet', 'freq': 'Twice daily'},
                {'name': 'Amlodipine 5mg', 'dose': '1 tablet', 'freq': 'Once daily'},
                {'name': 'Vitamin D3', 'dose': '1 sachet', 'freq': 'Once weekly'},
            ],
        }
    })


@profile_bp.route('', methods=['PUT'])
@require_auth
def update_profile():
    """
    Update user profile.
    ---
    tags:
      - Profile
    security:
      - Bearer: []
    parameters:
      - in: body
        name: body
        schema:
          type: object
          properties:
            name:
              type: string
            phone:
              type: string
            location:
              type: string
            blood_group:
              type: string
    responses:
      200:
        description: Profile updated
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body is required'}), 400

    fields = []
    values = []

    for field in ['name', 'phone', 'location', 'blood_group']:
        if field in data:
            fields.append(f"{field} = ?")
            values.append(data[field])

    if not fields:
        return jsonify({'error': 'No fields to update'}), 400

    values.append(g.current_user['id'])
    execute_db(f"UPDATE Users SET {', '.join(fields)} WHERE id = ?", values)

    user = query_db("SELECT * FROM Users WHERE id = ?", [g.current_user['id']], one=True)
    logger.info(f"👤 Profile updated for user {g.current_user['id']}")

    return jsonify({
        'success': True,
        'user': {
            'id': user['id'],
            'name': user['name'],
            'email': user.get('email'),
            'phone': user.get('phone'),
            'role': user['role'],
            'location': user.get('location'),
            'blood_group': user.get('blood_group'),
        }
    })
