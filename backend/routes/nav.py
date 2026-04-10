"""
Navigation API — role-based navigation items.
"""

import logging
from flask import Blueprint, jsonify, g
from auth.middleware import require_auth

logger = logging.getLogger(__name__)

nav_bp = Blueprint('nav', __name__, url_prefix='/api/nav')

ALL_NAV_ITEMS = [
    {'path': '/home', 'label': 'Home', 'icon': 'Home', 'roles': ['patient', 'asha', 'doctor']},
    {'path': '/symptoms', 'label': 'Symptoms', 'icon': 'Mic', 'roles': ['patient', 'doctor']},
    {'path': '/asha-dashboard', 'label': 'ASHA Dashboard', 'icon': 'LayoutDashboard', 'roles': ['asha', 'doctor']},
    {'path': '/sos', 'label': 'SOS', 'icon': 'Siren', 'roles': ['patient', 'asha', 'doctor'], 'className': 'nav-sos'},
    {'path': '/telemedicine', 'label': 'Consult', 'icon': 'Video', 'roles': ['patient', 'asha', 'doctor']},
    {'path': '/scanner', 'label': 'Scanner', 'icon': 'ScanLine', 'roles': ['patient', 'doctor']},
    {'path': '/booking', 'label': 'Booking', 'icon': 'CalendarDays', 'roles': ['patient', 'asha']},
    {'path': '/my-appointments', 'label': 'Appointments', 'icon': 'CalendarCheck', 'roles': ['patient', 'asha']},
    {'path': '/blood-bank', 'label': 'Blood Bank', 'icon': 'Droplets', 'roles': ['patient', 'asha']},
    {'path': '/opd', 'label': 'OPD Monitor', 'icon': 'ListOrdered', 'roles': ['patient', 'doctor']},
    {'path': '/reports', 'label': 'Reports', 'icon': 'FileText', 'roles': ['patient', 'asha', 'doctor']},
]


@nav_bp.route('/items', methods=['GET'])
@require_auth
def get_nav_items():
    """
    Get role-based navigation items.
    ---
    tags:
      - Navigation
    security:
      - Bearer: []
    responses:
      200:
        description: Navigation items filtered by user role
    """
    user_role = g.current_user['role']
    filtered = [item for item in ALL_NAV_ITEMS if user_role in item['roles']]

    return jsonify({
        'items': filtered,
        'user': {
            'name': g.current_user['name'],
            'role': user_role,
        }
    })
