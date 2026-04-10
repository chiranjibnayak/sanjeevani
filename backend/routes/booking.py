"""
Booking & Bed Availability API — hospital booking, time slots, bed status.
"""

import random
import logging
from flask import Blueprint, request, jsonify, g
from auth.middleware import require_auth
from database.schema import query_db, execute_db

logger = logging.getLogger(__name__)

booking_bp = Blueprint('booking', __name__, url_prefix='/api/booking')

HOSPITALS_LIST = ['AIIMS Delhi', 'Safdarjung Hospital', 'Max Super Specialty', 'Apollo Hospital']
DEPARTMENTS = ['General Medicine', 'Orthopedics', 'Pediatrics', 'ENT', 'Dermatology', 'Cardiology']
DOCTORS = ['Dr. Ananya Patel', 'Dr. Rajesh Kumar', 'Dr. Sneha Gupta', 'Dr. Vikram Singh']
TIME_SLOTS = ['9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
              '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM']


@booking_bp.route('/hospitals', methods=['GET'])
@require_auth
def get_hospitals():
    """
    Get list of hospitals for booking.
    ---
    tags:
      - Booking
    security:
      - Bearer: []
    responses:
      200:
        description: Hospital options
    """
    return jsonify({
        'hospitals': HOSPITALS_LIST,
        'departments': DEPARTMENTS,
        'doctors': DOCTORS,
    })


@booking_bp.route('/slots', methods=['GET'])
@require_auth
def get_time_slots():
    """
    Get available time slots.
    ---
    tags:
      - Booking
    security:
      - Bearer: []
    responses:
      200:
        description: Available time slots
    """
    return jsonify({'time_slots': TIME_SLOTS})


@booking_bp.route('/book', methods=['POST'])
@require_auth
def create_booking():
    """
    Book a hospital appointment.
    ---
    tags:
      - Booking
    security:
      - Bearer: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          properties:
            hospital:
              type: string
            department:
              type: string
            doctor:
              type: string
            date:
              type: string
            time:
              type: string
    responses:
      201:
        description: Booking confirmed
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body is required'}), 400

    hospital = data.get('hospital', '')
    department = data.get('department', '')
    doctor = data.get('doctor', '')
    date = data.get('date', '')
    time = data.get('time', '')

    if not hospital or not date or not time:
        return jsonify({'error': 'Hospital, date, and time are required'}), 400

    booking_id = execute_db(
        """INSERT INTO Bookings (user_id, hospital, department, doctor, date, time, status)
           VALUES (?, ?, ?, ?, ?, ?, 'confirmed')""",
        [g.current_user['id'], hospital, department, doctor, date, time]
    )

    booking = query_db("SELECT * FROM Bookings WHERE id = ?", [booking_id], one=True)
    logger.info(f"✅ Booking created: {hospital} on {date} at {time}")

    return jsonify({'success': True, 'booking': booking}), 201


@booking_bp.route('/beds', methods=['GET'])
@require_auth
def get_bed_availability():
    """
    Get bed availability for hospitals.
    ---
    tags:
      - Booking
    security:
      - Bearer: []
    parameters:
      - name: hospital
        in: query
        type: string
        required: false
    responses:
      200:
        description: Bed availability data
    """
    hospital = request.args.get('hospital', '')
    if hospital:
        beds = query_db("SELECT * FROM BedAvailability WHERE hospital = ?", [hospital])
    else:
        beds = query_db("SELECT * FROM BedAvailability")

    return jsonify({'beds': beds})


@booking_bp.route('/beds/refresh', methods=['POST'])
@require_auth
def refresh_beds():
    """
    Refresh bed availability (simulates real-time update).
    ---
    tags:
      - Booking
    security:
      - Bearer: []
    responses:
      200:
        description: Updated bed data
    """
    beds = query_db("SELECT * FROM BedAvailability")
    updated = []
    for bed in beds:
        new_avail = max(0, bed['available'] + random.randint(-2, 2))
        status = 'full' if new_avail == 0 else ('warning' if new_avail <= 2 else 'available')
        execute_db(
            "UPDATE BedAvailability SET available = ?, status = ? WHERE id = ?",
            [new_avail, status, bed['id']]
        )
        updated.append({**bed, 'available': new_avail, 'status': status})

    return jsonify({'beds': updated})
