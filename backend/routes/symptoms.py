"""
Symptom Logging API — CRUD operations for symptom entries.
"""

import logging
from flask import Blueprint, request, jsonify, g
from auth.middleware import require_auth, require_role
from database.schema import query_db, execute_db

logger = logging.getLogger(__name__)

symptoms_bp = Blueprint('symptoms', __name__, url_prefix='/api/symptoms')


@symptoms_bp.route('', methods=['GET'])
@require_auth
def get_symptoms():
    """
    Get symptom history for the current user.
    ---
    tags:
      - Symptoms
    security:
      - Bearer: []
    responses:
      200:
        description: List of symptoms
    """
    user_id = g.current_user['id']
    symptoms = query_db(
        "SELECT * FROM Symptoms WHERE user_id = ? ORDER BY created_at DESC",
        [user_id]
    )
    return jsonify({'symptoms': symptoms})


@symptoms_bp.route('', methods=['POST'])
@require_auth
def create_symptom():
    """
    Log a new symptom.
    ---
    tags:
      - Symptoms
    security:
      - Bearer: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          properties:
            name:
              type: string
              example: "Headache"
            description:
              type: string
              example: "Persistent dull pain"
            severity:
              type: string
              enum: [mild, moderate, high]
    responses:
      201:
        description: Symptom logged successfully
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body is required'}), 400

    name = data.get('name', '').strip()
    description = data.get('description', '').strip()
    severity = data.get('severity', 'mild')
    date = data.get('date', '')

    if not description:
        return jsonify({'error': 'Description is required'}), 400

    if not name:
        # Auto-generate name from first 3 words of description
        name = ' '.join(description.split()[:3])

    if severity not in ('mild', 'moderate', 'high'):
        severity = 'mild'

    from datetime import datetime
    if not date:
        date = datetime.now().strftime('%Y-%m-%d')

    symptom_id = execute_db(
        """INSERT INTO Symptoms (user_id, name, description, severity, date)
           VALUES (?, ?, ?, ?, ?)""",
        [g.current_user['id'], name, description, severity, date]
    )

    symptom = query_db("SELECT * FROM Symptoms WHERE id = ?", [symptom_id], one=True)
    logger.info(f"✅ Symptom logged: {name} by user {g.current_user['id']}")

    return jsonify({'success': True, 'symptom': symptom}), 201


@symptoms_bp.route('/<int:symptom_id>', methods=['GET'])
@require_auth
def get_symptom(symptom_id):
    """
    Get a single symptom by ID.
    ---
    tags:
      - Symptoms
    security:
      - Bearer: []
    parameters:
      - name: symptom_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Symptom details
      404:
        description: Symptom not found
    """
    symptom = query_db(
        "SELECT * FROM Symptoms WHERE id = ? AND user_id = ?",
        [symptom_id, g.current_user['id']], one=True
    )
    if not symptom:
        return jsonify({'error': 'Symptom not found'}), 404
    return jsonify({'symptom': symptom})


@symptoms_bp.route('/<int:symptom_id>', methods=['DELETE'])
@require_auth
def delete_symptom(symptom_id):
    """
    Delete a symptom entry.
    ---
    tags:
      - Symptoms
    security:
      - Bearer: []
    parameters:
      - name: symptom_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Symptom deleted
    """
    symptom = query_db(
        "SELECT * FROM Symptoms WHERE id = ? AND user_id = ?",
        [symptom_id, g.current_user['id']], one=True
    )
    if not symptom:
        return jsonify({'error': 'Symptom not found'}), 404

    execute_db("DELETE FROM Symptoms WHERE id = ?", [symptom_id])
    logger.info(f"🗑️ Symptom deleted: {symptom_id}")

    return jsonify({'success': True, 'message': 'Symptom deleted'})
