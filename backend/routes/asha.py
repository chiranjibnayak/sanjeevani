"""
ASHA Worker Dashboard API — patients, slots, and summary stats.
"""

import logging
from flask import Blueprint, request, jsonify, g
from auth.middleware import require_auth, require_role
from database.schema import query_db, execute_db

logger = logging.getLogger(__name__)

asha_bp = Blueprint('asha', __name__, url_prefix='/api/asha')


@asha_bp.route('/patients', methods=['GET'])
@require_auth
def get_patients():
    """
    Get patient list for ASHA dashboard.
    ---
    tags:
      - ASHA Dashboard
    security:
      - Bearer: []
    parameters:
      - name: search
        in: query
        type: string
        required: false
    responses:
      200:
        description: List of patients
    """
    search = request.args.get('search', '').strip()

    if search:
        patients = query_db(
            """SELECT * FROM PatientRecords
               WHERE name LIKE ? OR village LIKE ?
               ORDER BY last_visit DESC""",
            [f'%{search}%', f'%{search}%']
        )
    else:
        patients = query_db("SELECT * FROM PatientRecords ORDER BY last_visit DESC")

    return jsonify({'patients': patients})


@asha_bp.route('/slots', methods=['GET'])
@require_auth
def get_slots():
    """
    Get slots for the current ASHA worker.
    ---
    tags:
      - ASHA Dashboard
    security:
      - Bearer: []
    responses:
      200:
        description: List of slots
    """
    slots = query_db(
        "SELECT * FROM Slots WHERE asha_id = ? ORDER BY date DESC",
        [g.current_user['id']]
    )
    return jsonify({'slots': slots})


@asha_bp.route('/slots', methods=['POST'])
@require_auth
def create_slot():
    """
    Register a new slot.
    ---
    tags:
      - ASHA Dashboard
    security:
      - Bearer: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          properties:
            date:
              type: string
              example: "2026-04-15"
            time:
              type: string
              example: "10:00 AM"
            patientName:
              type: string
              example: "Amit Kumar"
            location:
              type: string
              example: "Rampur"
    responses:
      201:
        description: Slot registered
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body is required'}), 400

    date = data.get('date', '')
    time = data.get('time', '')
    patient_name = data.get('patientName', '').strip()
    location = data.get('location', '').strip()

    if not date or not time or not patient_name:
        return jsonify({'error': 'Date, time, and patient name are required'}), 400

    slot_id = execute_db(
        """INSERT INTO Slots (asha_id, patient_name, date, time, location, status)
           VALUES (?, ?, ?, ?, ?, 'pending')""",
        [g.current_user['id'], patient_name, date, time, location]
    )

    # Also create a patient record
    existing = query_db(
        "SELECT id FROM PatientRecords WHERE name = ? AND village = ?",
        [patient_name, location], one=True
    )
    if not existing:
        import random
        execute_db(
            """INSERT INTO PatientRecords (name, age, village, status, last_visit, asha_worker)
               VALUES (?, ?, ?, 'pending', ?, ?)""",
            [patient_name, random.randint(20, 70), location, date, g.current_user['name']]
        )

    slot = query_db("SELECT * FROM Slots WHERE id = ?", [slot_id], one=True)
    logger.info(f"✅ Slot registered by ASHA {g.current_user['id']}: {patient_name}")

    return jsonify({'success': True, 'slot': slot}), 201


@asha_bp.route('/summary', methods=['GET'])
@require_auth
def get_summary():
    """
    Get ASHA dashboard summary stats.
    ---
    tags:
      - ASHA Dashboard
    security:
      - Bearer: []
    responses:
      200:
        description: Dashboard summary
    """
    total = query_db("SELECT COUNT(*) as count FROM PatientRecords", one=True)
    pending = query_db("SELECT COUNT(*) as count FROM PatientRecords WHERE status='pending'", one=True)
    completed = query_db("SELECT COUNT(*) as count FROM PatientRecords WHERE status='completed'", one=True)
    upcoming_slots = query_db(
        "SELECT COUNT(*) as count FROM Slots WHERE asha_id = ? AND status='pending'",
        [g.current_user['id']], one=True
    )

    return jsonify({
        'total_patients': total['count'] if total else 0,
        'pending_visits': pending['count'] if pending else 0,
        'completed_today': completed['count'] if completed else 0,
        'upcoming_slots': upcoming_slots['count'] if upcoming_slots else 0,
    })
