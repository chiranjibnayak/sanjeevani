"""
Health Reports API — medical records, metrics, upload.
"""

import logging
from flask import Blueprint, request, jsonify, g
from auth.middleware import require_auth
from database.schema import query_db, execute_db

logger = logging.getLogger(__name__)

reports_bp = Blueprint('reports', __name__, url_prefix='/api/reports')

HEALTH_METRICS = [
    {'label': 'Blood Pressure', 'value': '120/80', 'unit': 'mmHg', 'trend': 'stable', 'color': '#C62828'},
    {'label': 'Blood Sugar', 'value': '95', 'unit': 'mg/dL', 'trend': 'down', 'color': '#EF6C00'},
    {'label': 'Cholesterol', 'value': '180', 'unit': 'mg/dL', 'trend': 'down', 'color': '#6A1B9A'},
    {'label': 'Hemoglobin', 'value': '13.5', 'unit': 'g/dL', 'trend': 'up', 'color': '#2E7D32'},
]


@reports_bp.route('', methods=['GET'])
@require_auth
def get_reports():
    """
    Get health reports for the current user.
    ---
    tags:
      - Health Reports
    security:
      - Bearer: []
    parameters:
      - name: search
        in: query
        type: string
        required: false
      - name: type
        in: query
        type: string
        required: false
    responses:
      200:
        description: List of health reports
    """
    user_id = g.current_user['id']
    search = request.args.get('search', '').strip()
    report_type = request.args.get('type', '').strip()

    query = "SELECT * FROM HealthReports WHERE user_id = ?"
    params = [user_id]

    if search:
        query += " AND (title LIKE ? OR doctor LIKE ?)"
        params.extend([f'%{search}%', f'%{search}%'])

    if report_type:
        query += " AND type = ?"
        params.append(report_type)

    query += " ORDER BY date DESC"
    reports = query_db(query, params)

    return jsonify({'reports': reports})


@reports_bp.route('/metrics', methods=['GET'])
@require_auth
def get_health_metrics():
    """
    Get health metrics (vitals overview).
    ---
    tags:
      - Health Reports
    security:
      - Bearer: []
    responses:
      200:
        description: Health metrics
    """
    return jsonify({'metrics': HEALTH_METRICS})


@reports_bp.route('/upload', methods=['POST'])
@require_auth
def upload_report():
    """
    Upload a health report.
    ---
    tags:
      - Health Reports
    security:
      - Bearer: []
    parameters:
      - in: body
        name: body
        schema:
          type: object
          properties:
            title:
              type: string
            type:
              type: string
    responses:
      201:
        description: Report uploaded
    """
    data = request.get_json() or {}
    title = data.get('title', 'Uploaded Report')
    report_type = data.get('type', 'Uploaded')

    from datetime import datetime
    report_id = execute_db(
        """INSERT INTO HealthReports (user_id, title, type, icon, hospital, doctor, date)
           VALUES (?, ?, ?, '📎', '—', '—', ?)""",
        [g.current_user['id'], title, report_type, datetime.now().strftime('%Y-%m-%d')]
    )

    report = query_db("SELECT * FROM HealthReports WHERE id = ?", [report_id], one=True)
    logger.info(f"📄 Report uploaded: {title}")

    return jsonify({'success': True, 'report': report}), 201


@reports_bp.route('/types', methods=['GET'])
@require_auth
def get_report_types():
    """
    Get distinct report types.
    ---
    tags:
      - Health Reports
    security:
      - Bearer: []
    responses:
      200:
        description: List of report types
    """
    types = query_db(
        "SELECT DISTINCT type FROM HealthReports WHERE user_id = ?",
        [g.current_user['id']]
    )
    return jsonify({'types': [t['type'] for t in types]})
