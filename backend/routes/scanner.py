"""
Disease Scanner API — mock AI-based diagnosis.
"""

import random
import logging
from flask import Blueprint, request, jsonify
from auth.middleware import require_auth

logger = logging.getLogger(__name__)

scanner_bp = Blueprint('scanner', __name__, url_prefix='/api/scanner')

MOCK_RESULTS = [
    {
        'condition': 'Possible Skin Rash — Eczema',
        'confidence': 85,
        'severity': 'moderate',
        'recommendation': 'Apply moisturizer. Consult a dermatologist if it persists for 7+ days.'
    },
    {
        'condition': 'Common Cold Symptoms',
        'confidence': 92,
        'severity': 'mild',
        'recommendation': 'Rest, stay hydrated, and take over-the-counter medication. See doctor if symptoms worsen.'
    },
    {
        'condition': 'Potential Fungal Infection',
        'confidence': 78,
        'severity': 'moderate',
        'recommendation': 'Keep the area clean and dry. Apply antifungal cream. Consult a doctor for prescription.'
    },
    {
        'condition': 'Allergic Reaction — Mild',
        'confidence': 88,
        'severity': 'mild',
        'recommendation': 'Take antihistamine. Avoid known allergens. Seek emergency care if breathing difficulty occurs.'
    },
    {
        'condition': 'Possible Conjunctivitis',
        'confidence': 81,
        'severity': 'moderate',
        'recommendation': 'Avoid touching eyes. Use prescribed eye drops. Consult an ophthalmologist.'
    },
]


@scanner_bp.route('/diagnose', methods=['POST'])
@require_auth
def diagnose():
    """
    Run AI-powered mock diagnosis on uploaded image or symptoms.
    ---
    tags:
      - Disease Scanner
    security:
      - Bearer: []
    parameters:
      - in: body
        name: body
        schema:
          type: object
          properties:
            symptoms:
              type: string
              example: "rash on arm, itching"
            image_uploaded:
              type: boolean
    responses:
      200:
        description: Diagnosis result
    """
    result = random.choice(MOCK_RESULTS)
    logger.info(f"🔬 Scan result: {result['condition']} ({result['confidence']}%)")

    return jsonify({
        'success': True,
        'result': result,
        'disclaimer': 'This is an AI-based preliminary assessment. Always consult a qualified doctor for diagnosis.'
    })
