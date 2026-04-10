"""
Page Scanner — scans React frontend pages and validates backend API connections.
Outputs a connection report for each page.

Usage:
    python -m scanner.page_scanner
    python -m scanner.page_scanner --frontend-path ../digital-sanjeevani
"""

import os
import re
import sys
import json
import logging
import argparse
import urllib.request
import urllib.error

logger = logging.getLogger(__name__)

# Page → API endpoint mapping
PAGE_API_MAP = {
    'Login.jsx': {
        'page': 'Sign Up / Login Page',
        'route': '/login',
        'endpoints': [
            ('POST', '/api/auth/login', 'Email/password login'),
            ('POST', '/api/auth/login-otp', 'OTP-based login'),
        ]
    },
    'SignUp.jsx': {
        'page': 'Sign Up Page',
        'route': '/signup',
        'endpoints': [
            ('POST', '/api/auth/signup', 'User registration'),
        ]
    },
    'ForgotPassword.jsx': {
        'page': 'Forgot Password Page',
        'route': '/forgot-password',
        'endpoints': [
            ('POST', '/api/auth/forgot-password', 'Password reset'),
        ]
    },
    'Home.jsx': {
        'page': 'Home Page',
        'route': '/home',
        'endpoints': [
            ('GET', '/api/home/profile', 'User profile'),
            ('GET', '/api/home/stats', 'Platform stats'),
        ]
    },
    'SymptomLogging.jsx': {
        'page': 'Symptom Logging Page',
        'route': '/symptoms',
        'endpoints': [
            ('GET', '/api/symptoms', 'List symptoms'),
            ('POST', '/api/symptoms', 'Log new symptom'),
        ]
    },
    'AshaDashboard.jsx': {
        'page': 'ASHA Worker Dashboard',
        'route': '/asha-dashboard',
        'endpoints': [
            ('GET', '/api/asha/patients', 'Patient list'),
            ('GET', '/api/asha/slots', 'View slots'),
            ('POST', '/api/asha/slots', 'Register slot'),
            ('GET', '/api/asha/summary', 'Dashboard stats'),
        ]
    },
    'PatientDetail.jsx': {
        'page': 'Patient Detail Page',
        'route': '/patient/:id',
        'endpoints': [
            ('GET', '/api/patients/1', 'Patient details'),
            ('POST', '/api/patients/1/notes', 'Save notes'),
        ]
    },
    'EmergencySOS.jsx': {
        'page': 'Emergency SOS + Map',
        'route': '/sos',
        'endpoints': [
            ('POST', '/api/sos/trigger', 'Trigger SOS'),
            ('GET', '/api/sos/hospitals', 'Nearby hospitals'),
            ('GET', '/api/sos/contacts', 'Emergency contacts'),
        ]
    },
    'DiseaseScanner.jsx': {
        'page': 'Disease Scanner Page',
        'route': '/scanner',
        'endpoints': [
            ('POST', '/api/scanner/diagnose', 'Mock diagnosis'),
        ]
    },
    'Booking.jsx': {
        'page': 'Booking & Bed Availability',
        'route': '/booking',
        'endpoints': [
            ('GET', '/api/booking/hospitals', 'Hospital list'),
            ('GET', '/api/booking/slots', 'Time slots'),
            ('POST', '/api/booking/book', 'Create booking'),
            ('GET', '/api/booking/beds', 'Bed availability'),
        ]
    },
    'MyAppointments.jsx': {
        'page': 'My Appointments',
        'route': '/my-appointments',
        'endpoints': [
            ('GET', '/api/appointments', 'Appointment list'),
            ('DELETE', '/api/appointments/1', 'Cancel appointment'),
        ]
    },
    'BloodBank.jsx': {
        'page': 'Blood Bank Page',
        'route': '/blood-bank',
        'endpoints': [
            ('GET', '/api/blood-bank/search', 'Search blood banks'),
            ('POST', '/api/blood-bank/donate', 'Register donor'),
            ('POST', '/api/blood-bank/request', 'Request blood'),
            ('GET', '/api/blood-bank/camps', 'Donation camps'),
        ]
    },
    'OPDMonitoring.jsx': {
        'page': 'Live OPD Monitoring',
        'route': '/opd',
        'endpoints': [
            ('GET', '/api/opd/queue', 'Queue status'),
            ('GET', '/api/opd/departments', 'Department status'),
            ('GET', '/api/opd/token', 'User token info'),
        ]
    },
    'Telemedicine.jsx': {
        'page': 'Telemedicine Page',
        'route': '/telemedicine',
        'endpoints': [
            ('GET', '/api/telemedicine/doctors', 'Available doctors'),
            ('GET', '/api/telemedicine/history', 'Consultation history'),
        ]
    },
    'HealthReports.jsx': {
        'page': 'Health Reports Page',
        'route': '/reports',
        'endpoints': [
            ('GET', '/api/reports', 'Reports list'),
            ('GET', '/api/reports/metrics', 'Health metrics'),
            ('POST', '/api/reports/upload', 'Upload report'),
        ]
    },
    'Profile.jsx': {
        'page': 'Profile Page',
        'route': '/profile',
        'endpoints': [
            ('GET', '/api/profile', 'Get profile'),
            ('PUT', '/api/profile', 'Update profile'),
        ]
    },
    'NotFound.jsx': {
        'page': '404 Page',
        'route': '*',
        'endpoints': [
            ('GET', '/api/404', 'Not found JSON'),
        ]
    },
    'NoInternet.jsx': {
        'page': 'No Internet Page',
        'route': '(offline)',
        'endpoints': [
            ('GET', '/api/offline', 'Offline fallback'),
        ]
    },
}


def scan_frontend(frontend_path):
    """Scan the React pages directory and return found page files."""
    pages_dir = os.path.join(frontend_path, 'src', 'pages')
    if not os.path.isdir(pages_dir):
        print(f"❌ Pages directory not found: {pages_dir}")
        return []

    pages = [f for f in os.listdir(pages_dir) if f.endswith('.jsx')]
    return sorted(pages)


def test_endpoint(base_url, method, path):
    """Test if an API endpoint is reachable."""
    url = f"{base_url}{path}"
    try:
        req = urllib.request.Request(url, method=method if method == 'GET' else method)
        req.add_header('Content-Type', 'application/json')
        if method in ('POST', 'PUT', 'DELETE'):
            data = json.dumps({}).encode('utf-8')
            req = urllib.request.Request(url, data=data, method=method)
            req.add_header('Content-Type', 'application/json')

        response = urllib.request.urlopen(req, timeout=5)
        return response.status, True
    except urllib.error.HTTPError as e:
        # 401, 403 mean the endpoint exists but requires auth
        if e.code in (401, 403):
            return e.code, True
        return e.code, False
    except Exception:
        return 0, False


def run_scan(frontend_path='../digital-sanjeevani', base_url='http://localhost:5000', test_api=False):
    """Run the full page scan and generate a connection report."""
    print("=" * 70)
    print("  📡 Digital Sanjeevani — Page Scanner & API Connection Report")
    print("=" * 70)
    print()

    # Scan frontend pages
    found_pages = scan_frontend(frontend_path)
    print(f"  📁 Frontend path: {os.path.abspath(frontend_path)}")
    print(f"  🔍 Found {len(found_pages)} page files")
    print()

    total_endpoints = 0
    connected = 0
    missing_pages = []

    for page_file in found_pages:
        mapping = PAGE_API_MAP.get(page_file)
        if not mapping:
            print(f"  ⚠️  {page_file} — No backend mapping defined")
            missing_pages.append(page_file)
            continue

        print(f"  📄 {mapping['page']}")
        print(f"     File: {page_file} → Route: {mapping['route']}")

        for method, endpoint, desc in mapping['endpoints']:
            total_endpoints += 1
            if test_api:
                status, ok = test_endpoint(base_url, method, endpoint)
                icon = '✅' if ok else '❌'
                status_text = f" [{status}]" if status else " [unreachable]"
                if ok:
                    connected += 1
            else:
                icon = '🔗'
                status_text = ' [mapped]'
                connected += 1

            print(f"     {icon} {method:6s} {endpoint:40s} — {desc}{status_text}")

        print()

    # Summary
    print("=" * 70)
    print(f"  📊 Summary:")
    print(f"     Pages scanned:    {len(found_pages)}")
    print(f"     Pages mapped:     {len(found_pages) - len(missing_pages)}")
    print(f"     Total endpoints:  {total_endpoints}")
    print(f"     Connected:        {connected}/{total_endpoints}")
    if missing_pages:
        print(f"     ⚠️  Unmapped pages: {', '.join(missing_pages)}")
    print("=" * 70)

    return connected == total_endpoints


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Scan React pages and validate API connections')
    parser.add_argument('--frontend-path', default='../digital-sanjeevani',
                        help='Path to the React frontend directory')
    parser.add_argument('--base-url', default='http://localhost:5000',
                        help='Backend base URL')
    parser.add_argument('--test', action='store_true',
                        help='Actually test API endpoints (requires backend running)')

    args = parser.parse_args()
    success = run_scan(args.frontend_path, args.base_url, args.test)
    sys.exit(0 if success else 1)
