"""
Appointments API — CRUD for user appointments (My Appointments page).
"""

import logging
from flask import Blueprint, request, jsonify, g
from auth.middleware import require_auth
from database.schema import query_db, execute_db

logger = logging.getLogger(__name__)

appointments_bp = Blueprint('appointments', __name__, url_prefix='/api/appointments')


@appointments_bp.route('', methods=['GET'])
@require_auth
def get_appointments():
    """
    Get all appointments for the current user.
    ---
    tags:
      - Appointments
    security:
      - Bearer: []
    parameters:
      - name: tab
        in: query
        type: string
        enum: [upcoming, past, cancelled]
        required: false
    responses:
      200:
        description: List of appointments
    """
    user_id = g.current_user['id']
    tab = request.args.get('tab', '')

    if tab == 'upcoming':
        appointments = query_db(
            """SELECT * FROM Bookings WHERE user_id = ? AND status IN ('pending', 'confirmed')
               ORDER BY date ASC""",
            [user_id]
        )
    elif tab == 'past':
        appointments = query_db(
            "SELECT * FROM Bookings WHERE user_id = ? AND status = 'completed' ORDER BY date DESC",
            [user_id]
        )
    elif tab == 'cancelled':
        appointments = query_db(
            "SELECT * FROM Bookings WHERE user_id = ? AND status = 'cancelled' ORDER BY date DESC",
            [user_id]
        )
    else:
        appointments = query_db(
            "SELECT * FROM Bookings WHERE user_id = ? ORDER BY date DESC",
            [user_id]
        )

    # Add tab field for frontend compatibility
    for appt in appointments:
        if appt['status'] in ('pending', 'confirmed'):
            appt['tab'] = 'upcoming'
        elif appt['status'] == 'completed':
            appt['tab'] = 'past'
        elif appt['status'] == 'cancelled':
            appt['tab'] = 'cancelled'

    return jsonify({'appointments': appointments})


@appointments_bp.route('/<int:appt_id>', methods=['PUT'])
@require_auth
def update_appointment(appt_id):
    """
    Update an appointment (reschedule or change status).
    ---
    tags:
      - Appointments
    security:
      - Bearer: []
    parameters:
      - name: appt_id
        in: path
        type: integer
        required: true
      - in: body
        name: body
        schema:
          type: object
          properties:
            status:
              type: string
              enum: [pending, confirmed, completed, cancelled]
            date:
              type: string
            time:
              type: string
    responses:
      200:
        description: Appointment updated
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body is required'}), 400

    appt = query_db(
        "SELECT * FROM Bookings WHERE id = ? AND user_id = ?",
        [appt_id, g.current_user['id']], one=True
    )
    if not appt:
        return jsonify({'error': 'Appointment not found'}), 404

    fields = []
    values = []

    if 'status' in data:
        fields.append("status = ?")
        values.append(data['status'])
    if 'date' in data:
        fields.append("date = ?")
        values.append(data['date'])
    if 'time' in data:
        fields.append("time = ?")
        values.append(data['time'])

    if not fields:
        return jsonify({'error': 'No fields to update'}), 400

    values.append(appt_id)
    execute_db(f"UPDATE Bookings SET {', '.join(fields)} WHERE id = ?", values)

    updated = query_db("SELECT * FROM Bookings WHERE id = ?", [appt_id], one=True)
    logger.info(f"📅 Appointment {appt_id} updated")

    return jsonify({'success': True, 'appointment': updated})


@appointments_bp.route('/<int:appt_id>', methods=['DELETE'])
@require_auth
def cancel_appointment(appt_id):
    """
    Cancel an appointment.
    ---
    tags:
      - Appointments
    security:
      - Bearer: []
    parameters:
      - name: appt_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Appointment cancelled
    """
    appt = query_db(
        "SELECT * FROM Bookings WHERE id = ? AND user_id = ?",
        [appt_id, g.current_user['id']], one=True
    )
    if not appt:
        return jsonify({'error': 'Appointment not found'}), 404

    execute_db("UPDATE Bookings SET status = 'cancelled' WHERE id = ?", [appt_id])
    logger.info(f"❌ Appointment {appt_id} cancelled")

    return jsonify({'success': True, 'message': 'Appointment cancelled'})
