"""
Swagger / Flasgger configuration for auto API documentation.
"""


SWAGGER_TEMPLATE = {
    "swagger": "2.0",
    "info": {
        "title": "Digital Sanjeevani API",
        "description": (
            "RESTful APIs for the Digital Sanjeevani healthcare platform.\n\n"
            "**Authentication:** Most endpoints require a Bearer token.\n"
            "Use `/api/auth/login` to get a token.\n\n"
            "**Demo Accounts:**\n"
            "- patient@demo.com (Patient)\n"
            "- asha@demo.com (ASHA Worker)\n"
            "- doctor@demo.com (Doctor)\n"
            "- Password: any\n\n"
            "**Base URL:** http://localhost:5000/api"
        ),
        "version": "1.0.0",
        "contact": {
            "name": "Digital Sanjeevani Team",
        }
    },
    "basePath": "/",
    "schemes": ["http"],
    "securityDefinitions": {
        "Bearer": {
            "type": "apiKey",
            "name": "Authorization",
            "in": "header",
            "description": "JWT token. Format: Bearer <token>"
        }
    },
    "tags": [
        {"name": "Authentication", "description": "Login, Signup, OTP, Password Reset"},
        {"name": "Home", "description": "Home page data"},
        {"name": "Navigation", "description": "Role-based navigation"},
        {"name": "Symptoms", "description": "Symptom logging CRUD"},
        {"name": "ASHA Dashboard", "description": "ASHA worker tools"},
        {"name": "Patients", "description": "Patient details and notes"},
        {"name": "Emergency SOS", "description": "Emergency alerts and hospitals"},
        {"name": "Disease Scanner", "description": "AI-powered diagnosis"},
        {"name": "Booking", "description": "Hospital booking and beds"},
        {"name": "Appointments", "description": "Appointment management"},
        {"name": "Blood Bank", "description": "Blood search and donation"},
        {"name": "OPD Monitoring", "description": "Live OPD queue tracking"},
        {"name": "Telemedicine", "description": "Video consultation"},
        {"name": "Health Reports", "description": "Medical records and reports"},
        {"name": "Profile", "description": "User profile management"},
        {"name": "Fallback", "description": "404 and offline routes"},
    ]
}

SWAGGER_CONFIG = {
    "headers": [],
    "specs": [
        {
            "endpoint": "apispec",
            "route": "/apispec.json",
            "rule_filter": lambda rule: True,
            "model_filter": lambda tag: True,
        }
    ],
    "static_url_path": "/flasgger_static",
    "swagger_ui": True,
    "specs_route": "/apidocs/",
}
