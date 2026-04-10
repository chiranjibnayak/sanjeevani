"""
OPD Monitoring API — queue tracking, department status, real-time via SocketIO.
"""

import logging
from flask import Blueprint, request, jsonify, g
from auth.middleware import require_auth
from database.schema import query_db, execute_db

logger = logging.getLogger(__name__)

opd_bp = Blueprint('opd', __name__, url_prefix='/api/opd')


@opd_bp.route('/queue', methods=['GET'])
@require_auth
def get_queue_status():
    """
    Get current OPD queue status.
    ---
    tags:
      - OPD Monitoring
    security:
      - Bearer: []
    parameters:
      - name: hospital
        in: query
        type: string
        required: false
    responses:
      200:
        description: Queue status
    """
    hospital = request.args.get('hospital', 'City General Hospital')
    departments = query_db(
        "SELECT * FROM OPDQueue WHERE hospital = ?",
        [hospital]
    )

    total_waiting = sum(d['total_waiting'] for d in departments)
    active_doctors = sum(1 for d in departments if d['status'] == 'active')
    open_opds = sum(1 for d in departments if d['status'] != 'closed')

    return jsonify({
        'departments': departments,
        'stats': {
            'total_in_queue': total_waiting,
            'avg_wait': '12 min',
            'active_doctors': active_doctors,
            'open_opds': open_opds,
        }
    })


@opd_bp.route('/departments', methods=['GET'])
@require_auth
def get_departments():
    """
    Get department-wise OPD status.
    ---
    tags:
      - OPD Monitoring
    security:
      - Bearer: []
    responses:
      200:
        description: Department status list
    """
    departments = query_db("SELECT * FROM OPDQueue ORDER BY department")
    return jsonify({'departments': departments})


@opd_bp.route('/token', methods=['GET'])
@require_auth
def get_user_token():
    """
    Get user's token info and wait time estimate.
    ---
    tags:
      - OPD Monitoring
    security:
      - Bearer: []
    responses:
      200:
        description: Token and wait time
    """
    # Mock token assignment
    current_token = 47
    user_token = 52
    wait_time = max(0, (user_token - current_token) * 3)

    return jsonify({
        'current_token': current_token,
        'user_token': user_token,
        'wait_time_minutes': wait_time,
    })


def setup_socketio_events(socketio):
    """Register SocketIO events for real-time OPD updates."""

    @socketio.on('connect', namespace='/opd')
    def handle_connect():
        logger.info("🔌 Client connected to OPD SocketIO")

    @socketio.on('disconnect', namespace='/opd')
    def handle_disconnect():
        logger.info("🔌 Client disconnected from OPD SocketIO")

    @socketio.on('subscribe_opd', namespace='/opd')
    def handle_subscribe(data):
        hospital = data.get('hospital', 'City General Hospital')
        logger.info(f"📡 Subscribed to OPD updates for: {hospital}")

    def emit_opd_update():
        """Emit periodic OPD updates."""
        departments = query_db("SELECT * FROM OPDQueue WHERE status = 'active'")
        for dept in departments:
            new_token = dept['current_token'] + 1
            new_waiting = max(0, dept['total_waiting'] - 1)
            execute_db(
                "UPDATE OPDQueue SET current_token = ?, total_waiting = ? WHERE id = ?",
                [new_token, new_waiting, dept['id']]
            )

        updated = query_db("SELECT * FROM OPDQueue")
        socketio.emit('opd_update', {'departments': updated}, namespace='/opd')

    return emit_opd_update
