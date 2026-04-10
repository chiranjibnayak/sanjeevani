"""
Fallback routes — 404 and offline handlers.
"""

from flask import Blueprint, jsonify

fallback_bp = Blueprint('fallback', __name__, url_prefix='/api')


@fallback_bp.route('/404', methods=['GET'])
def not_found():
    """
    Not found fallback endpoint.
    ---
    tags:
      - Fallback
    responses:
      404:
        description: Page not found
    """
    return jsonify({'error': 'Page not found'}), 404


@fallback_bp.route('/offline', methods=['GET'])
def offline():
    """
    Offline fallback with hospitality-themed message.
    ---
    tags:
      - Fallback
    responses:
      200:
        description: Offline message
    """
    return jsonify({
        'status': 'offline',
        'message': 'No internet connection detected.',
        'greeting': "We'll be here when you're back online. Your health journey continues once you reconnect. Stay safe!",
        'tips': [
            'Check your Wi-Fi connection',
            'Toggle airplane mode off',
            'Move to a better signal area',
        ],
        'branding': '🩺 Digital Sanjeevani — Your Health, Our Priority',
    })
