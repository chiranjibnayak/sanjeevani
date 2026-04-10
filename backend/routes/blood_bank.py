"""
Blood Bank API — search, donate, request blood, donation camps.
"""

import logging
from flask import Blueprint, request, jsonify, g
from auth.middleware import require_auth
from database.schema import query_db, execute_db

logger = logging.getLogger(__name__)

blood_bank_bp = Blueprint('blood_bank', __name__, url_prefix='/api/blood-bank')


@blood_bank_bp.route('/search', methods=['GET'])
@require_auth
def search_blood_banks():
    """
    Search blood banks by blood group.
    ---
    tags:
      - Blood Bank
    security:
      - Bearer: []
    parameters:
      - name: group
        in: query
        type: string
        required: false
        example: "O+"
    responses:
      200:
        description: List of blood banks
    """
    group = request.args.get('group', '').strip()

    if group:
        banks = query_db(
            "SELECT * FROM BloodBank WHERE blood_groups LIKE ? ORDER BY distance",
            [f'%{group}%']
        )
    else:
        banks = query_db("SELECT * FROM BloodBank ORDER BY distance")

    # Parse blood_groups into array
    for bank in banks:
        if bank.get('blood_groups'):
            bank['groups'] = [g.strip() for g in bank['blood_groups'].split(',')]
        else:
            bank['groups'] = []

    return jsonify({'blood_banks': banks})


@blood_bank_bp.route('/donate', methods=['POST'])
@require_auth
def register_donor():
    """
    Register as a blood donor.
    ---
    tags:
      - Blood Bank
    security:
      - Bearer: []
    parameters:
      - in: body
        name: body
        schema:
          type: object
          properties:
            blood_group:
              type: string
              example: "O+"
    responses:
      201:
        description: Registered as donor
    """
    data = request.get_json() or {}
    blood_group = data.get('blood_group', g.current_user.get('blood_group', 'O+'))

    logger.info(f"🩸 User {g.current_user['id']} registered as donor ({blood_group})")

    return jsonify({
        'success': True,
        'message': f'Registered as {blood_group} donor. You will be notified when your blood type is needed.'
    }), 201


@blood_bank_bp.route('/request', methods=['POST'])
@require_auth
def request_blood():
    """
    Submit a blood request.
    ---
    tags:
      - Blood Bank
    security:
      - Bearer: []
    parameters:
      - in: body
        name: body
        schema:
          type: object
          properties:
            blood_group:
              type: string
            hospital:
              type: string
    responses:
      201:
        description: Blood request submitted
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body is required'}), 400

    blood_group = data.get('blood_group', '')
    hospital = data.get('hospital', '')

    if not blood_group:
        return jsonify({'error': 'Blood group is required'}), 400

    request_id = execute_db(
        """INSERT INTO BloodRequests (user_id, blood_group, hospital)
           VALUES (?, ?, ?)""",
        [g.current_user['id'], blood_group, hospital]
    )

    logger.info(f"🩸 Blood request: {blood_group} from {hospital}")

    return jsonify({
        'success': True,
        'request_id': request_id,
        'message': f'Blood request for {blood_group} sent to {hospital}.'
    }), 201


@blood_bank_bp.route('/camps', methods=['GET'])
@require_auth
def get_donation_camps():
    """
    Get upcoming blood donation camps.
    ---
    tags:
      - Blood Bank
    security:
      - Bearer: []
    responses:
      200:
        description: Donation camps list
    """
    camps = query_db("SELECT * FROM DonationCamps ORDER BY date ASC")
    return jsonify({'camps': camps})


@blood_bank_bp.route('/stats', methods=['GET'])
@require_auth
def get_blood_stats():
    """
    Get blood bank statistics.
    ---
    tags:
      - Blood Bank
    security:
      - Bearer: []
    responses:
      200:
        description: Blood bank stats
    """
    return jsonify({
        'donors': '500+',
        'blood_banks': '20+',
        'lives_saved': '100+',
    })
