"""
Patient Detail API — full patient info, visit history, medications, notes.
"""

import logging
from flask import Blueprint, request, jsonify, g
from auth.middleware import require_auth
from database.schema import query_db, execute_db

logger = logging.getLogger(__name__)

patients_bp = Blueprint('patients', __name__, url_prefix='/api/patients')

# Visit history (demo data)
VISIT_HISTORY = [
    {'date': '2026-04-08', 'purpose': 'Routine checkup', 'doctor': 'Dr. Ananya Patel', 'outcome': 'Medications continued'},
    {'date': '2026-03-25', 'purpose': 'Fever & cough', 'doctor': 'Dr. Sneha Gupta', 'outcome': 'Antibiotics prescribed'},
    {'date': '2026-03-10', 'purpose': 'Blood sugar monitoring', 'doctor': 'Self', 'outcome': 'Sugar levels normal'},
    {'date': '2026-02-20', 'purpose': 'Blood pressure check', 'doctor': 'Dr. Ananya Patel', 'outcome': 'BP slightly elevated'},
    {'date': '2026-02-01', 'purpose': 'Annual health screening', 'doctor': 'PHC Team', 'outcome': 'All reports normal'},
]


@patients_bp.route('/<int:patient_id>', methods=['GET'])
@require_auth
def get_patient_detail(patient_id):
    """
    Get full patient details including medical history.
    ---
    tags:
      - Patients
    security:
      - Bearer: []
    parameters:
      - name: patient_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Patient detail
      404:
        description: Patient not found
    """
    patient = query_db(
        "SELECT * FROM PatientRecords WHERE id = ?",
        [patient_id], one=True
    )
    if not patient:
        return jsonify({'error': 'Patient not found'}), 404

    # Parse comma-separated fields
    conditions = []
    if patient.get('conditions'):
        for c in patient['conditions'].split(','):
            conditions.append({'name': c.strip(), 'since': '2020', 'status': 'Monitoring'})

    medications = []
    if patient.get('medications'):
        for m in patient['medications'].split(','):
            medications.append({'name': m.strip(), 'dose': '1 tablet', 'freq': 'As prescribed'})

    allergies = []
    if patient.get('allergies'):
        allergies = [a.strip() for a in patient['allergies'].split(',')]

    return jsonify({
        'patient': dict(patient),
        'visit_history': VISIT_HISTORY,
        'conditions': conditions,
        'medications': medications,
        'allergies': allergies,
        'summary': {
            'total_visits': 12,
            'active_conditions': len(conditions),
            'medications_count': len(medications),
            'reports_count': 4,
        }
    })


@patients_bp.route('/<int:patient_id>/notes', methods=['POST'])
@require_auth
def save_notes(patient_id):
    """
    Save ASHA worker notes for a patient.
    ---
    tags:
      - Patients
    security:
      - Bearer: []
    parameters:
      - name: patient_id
        in: path
        type: integer
        required: true
      - in: body
        name: body
        schema:
          type: object
          properties:
            note:
              type: string
    responses:
      201:
        description: Notes saved
    """
    data = request.get_json()
    note_text = data.get('note', '').strip() if data else ''

    if not note_text:
        return jsonify({'error': 'Note text is required'}), 400

    note_id = execute_db(
        """INSERT INTO AshaNote (asha_id, patient_id, note) VALUES (?, ?, ?)""",
        [g.current_user['id'], patient_id, note_text]
    )
    logger.info(f"📝 ASHA note saved for patient {patient_id}")

    return jsonify({'success': True, 'note_id': note_id}), 201


@patients_bp.route('/<int:patient_id>/notes', methods=['GET'])
@require_auth
def get_notes(patient_id):
    """
    Get ASHA notes for a patient.
    ---
    tags:
      - Patients
    security:
      - Bearer: []
    responses:
      200:
        description: List of notes
    """
    notes = query_db(
        "SELECT * FROM AshaNote WHERE patient_id = ? ORDER BY created_at DESC",
        [patient_id]
    )
    return jsonify({'notes': notes})
