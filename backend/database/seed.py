"""
Seed database with initial data migrated from the React mockData.js.
Run once after schema initialization.
"""

import logging
from database.schema import get_connection

logger = logging.getLogger(__name__)


def seed_database():
    """Populate all tables with initial demo data."""
    conn = get_connection()
    try:
        # Check if already seeded
        count = conn.execute("SELECT COUNT(*) FROM Users").fetchone()[0]
        if count > 0:
            logger.info("Database already seeded, skipping.")
            return

        logger.info("🌱 Seeding database with initial data...")

        # ── Users (demo accounts matching frontend AuthContext) ──
        conn.executemany(
            """INSERT INTO Users (id, firebase_uid, name, email, phone, role, blood_group, location, specialization)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            [
                (1, 'demo-patient-uid', 'Rahul Sharma', 'patient@demo.com',
                 '+91 98765 43210', 'patient', 'O+', 'Delhi, India', None),
                (2, 'demo-asha-uid', 'Priya Devi', 'asha@demo.com',
                 '+91 87654 32109', 'asha', None, 'Patna, Bihar', None),
                (3, 'demo-doctor-uid', 'Dr. Ananya Patel', 'doctor@demo.com',
                 '+91 76543 21098', 'doctor', None, 'Mumbai, India', 'General Medicine'),
            ]
        )

        # ── Symptoms ──
        conn.executemany(
            """INSERT INTO Symptoms (id, user_id, name, description, severity, date)
               VALUES (?, ?, ?, ?, ?, ?)""",
            [
                (1, 1, 'Headache', 'Persistent dull pain in the frontal area', 'moderate', '2026-04-09'),
                (2, 1, 'Fever', 'Temperature recorded at 101.2°F', 'high', '2026-04-08'),
                (3, 1, 'Cough', 'Dry cough, occasional', 'mild', '2026-04-07'),
                (4, 1, 'Fatigue', 'General tiredness and low energy', 'moderate', '2026-04-06'),
            ]
        )

        # ── Patient Records (for ASHA dashboard) ──
        conn.executemany(
            """INSERT INTO PatientRecords (id, name, age, village, status, last_visit, phone, blood_group, asha_worker, gender, conditions, medications, allergies)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            [
                (1, 'Amit Kumar', 45, 'Rampur', 'active', '2026-04-08',
                 '+91 98765 43210', 'B+', 'Priya Devi', 'Male',
                 'Diabetes Type 2,Hypertension', 'Metformin 500mg,Amlodipine 5mg,Vitamin D3', 'Penicillin,Dust'),
                (2, 'Sunita Devi', 32, 'Lakshmipur', 'completed', '2026-04-07',
                 '+91 87654 32109', 'O+', 'Priya Devi', 'Female', None, None, None),
                (3, 'Ravi Shankar', 58, 'Gopalpur', 'pending', '2026-04-05',
                 '+91 76543 21098', 'A+', 'Priya Devi', 'Male', None, None, None),
                (4, 'Meera Bai', 28, 'Chandrapur', 'active', '2026-04-09',
                 '+91 65432 10987', 'AB+', 'Priya Devi', 'Female', None, None, None),
                (5, 'Dinesh Yadav', 67, 'Sunderpur', 'pending', '2026-04-03',
                 '+91 54321 09876', 'O-', 'Priya Devi', 'Male', None, None, None),
            ]
        )

        # ── Hospitals ──
        conn.executemany(
            """INSERT INTO Hospitals (id, name, lat, lng, type, distance)
               VALUES (?, ?, ?, ?, ?, ?)""",
            [
                (1, 'AIIMS Delhi', 28.5672, 77.2100, 'hospital', '2.3 km'),
                (2, 'Safdarjung Hospital', 28.5685, 77.2065, 'hospital', '3.1 km'),
                (3, 'Max Super Specialty', 28.5590, 77.2190, 'hospital', '4.5 km'),
            ]
        )

        # ── Blood Banks ──
        conn.executemany(
            """INSERT INTO BloodBank (id, name, address, phone, blood_groups, distance)
               VALUES (?, ?, ?, ?, ?, ?)""",
            [
                (1, 'Red Cross Blood Bank', 'Connaught Place, Delhi',
                 '+91-11-23456789', 'A+,B+,O+,AB+', '1.2 km'),
                (2, 'Rotary Blood Bank', 'Tughlakabad, Delhi',
                 '+91-11-23456790', 'A+,A-,O+,O-', '3.5 km'),
                (3, 'Lions Blood Bank', 'Rohini, Delhi',
                 '+91-11-23456791', 'B+,B-,AB+,O+', '5.8 km'),
                (4, 'Govt Blood Bank LHMC', 'Ajmeri Gate, Delhi',
                 '+91-11-23456792', 'A+,B+,O+,O-,AB+,AB-', '2.1 km'),
            ]
        )

        # ── Donation Camps ──
        conn.executemany(
            """INSERT INTO DonationCamps (id, name, date, venue, organizer)
               VALUES (?, ?, ?, ?, ?)""",
            [
                (1, 'World Blood Donor Day Camp', '2026-04-15',
                 'Community Hall, Saket', 'Red Cross Society'),
                (2, 'Youth Blood Drive', '2026-04-20',
                 'Delhi University Campus', 'NSS Delhi'),
                (3, 'Corporate Donation Camp', '2026-04-25',
                 'Cyber Hub, Gurugram', 'Rotary Club'),
            ]
        )

        # ── OPD Departments ──
        conn.executemany(
            """INSERT INTO OPDQueue (id, hospital, department, doctor, current_token, total_waiting, status)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            [
                (1, 'City General Hospital', 'General Medicine', 'Dr. Ananya Patel', 47, 8, 'active'),
                (2, 'City General Hospital', 'Orthopedics', 'Dr. Rajesh Kumar', 23, 5, 'active'),
                (3, 'City General Hospital', 'Pediatrics', 'Dr. Sneha Gupta', 15, 3, 'break'),
                (4, 'City General Hospital', 'ENT', 'Dr. Vikram Singh', 31, 6, 'active'),
                (5, 'City General Hospital', 'Dermatology', 'Dr. Priya Sharma', 12, 2, 'closed'),
            ]
        )

        # ── Bed Availability ──
        conn.executemany(
            """INSERT INTO BedAvailability (id, hospital, bed_type, available, total, status)
               VALUES (?, ?, ?, ?, ?, ?)""",
            [
                (1, 'AIIMS Delhi', 'ICU', 3, 20, 'available'),
                (2, 'AIIMS Delhi', 'General Ward', 12, 50, 'available'),
                (3, 'AIIMS Delhi', 'Emergency', 1, 10, 'warning'),
                (4, 'AIIMS Delhi', 'Pediatric', 0, 15, 'full'),
            ]
        )

        # ── Doctors (Telemedicine) ──
        conn.executemany(
            """INSERT INTO Doctors (id, name, specialty, rating, online)
               VALUES (?, ?, ?, ?, ?)""",
            [
                (1, 'Dr. Ananya Patel', 'General Medicine', 4.8, 1),
                (2, 'Dr. Rajesh Kumar', 'Orthopedics', 4.5, 1),
                (3, 'Dr. Sneha Gupta', 'Pediatrics', 4.9, 0),
                (4, 'Dr. Vikram Singh', 'ENT', 4.3, 1),
            ]
        )

        # ── Bookings (sample appointments) ──
        conn.executemany(
            """INSERT INTO Bookings (id, user_id, hospital, department, doctor, date, time, status)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            [
                (1, 1, 'AIIMS Delhi', 'General Medicine', 'Dr. Ananya Patel',
                 '2026-04-15', '10:00 AM', 'confirmed'),
                (2, 1, 'Max Super Specialty', 'Orthopedics', 'Dr. Rajesh Kumar',
                 '2026-04-18', '2:30 PM', 'pending'),
                (3, 1, 'Safdarjung Hospital', 'Pediatrics', 'Dr. Sneha Gupta',
                 '2026-04-22', '11:00 AM', 'confirmed'),
                (4, 1, 'AIIMS Delhi', 'ENT', 'Dr. Vikram Singh',
                 '2026-04-02', '9:30 AM', 'completed'),
                (5, 1, 'Apollo Hospital', 'Dermatology', 'Dr. Priya Sharma',
                 '2026-03-28', '3:00 PM', 'completed'),
                (6, 1, 'Max Super Specialty', 'General Medicine', 'Dr. Ananya Patel',
                 '2026-03-15', '10:00 AM', 'cancelled'),
            ]
        )

        # ── Consultations (Telemedicine history) ──
        conn.executemany(
            """INSERT INTO Consultations (id, user_id, doctor, date, duration, diagnosis, has_prescription)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            [
                (1, 1, 'Dr. Ananya Patel', '2026-04-05', '15 min',
                 'Upper respiratory infection', 1),
                (2, 1, 'Dr. Rajesh Kumar', '2026-03-28', '20 min',
                 'Mild sprain — left ankle', 1),
                (3, 1, 'Dr. Sneha Gupta', '2026-03-15', '10 min',
                 'Routine checkup — all normal', 0),
            ]
        )

        # ── Health Reports ──
        conn.executemany(
            """INSERT INTO HealthReports (id, user_id, title, type, icon, hospital, doctor, date)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            [
                (1, 1, 'Complete Blood Count', 'Blood Test', '🩸',
                 'AIIMS Delhi', 'Dr. Ananya Patel', '2026-04-05'),
                (2, 1, 'Chest X-Ray', 'Imaging', '📷',
                 'Max Hospital', 'Dr. Rajesh Kumar', '2026-03-28'),
                (3, 1, 'Blood Sugar (Fasting)', 'Blood Test', '🩸',
                 'AIIMS Delhi', 'Dr. Ananya Patel', '2026-03-20'),
                (4, 1, 'ECG Report', 'Cardiology', '❤️',
                 'Apollo Hospital', 'Dr. Sneha Gupta', '2026-03-15'),
                (5, 1, 'Thyroid Panel (T3, T4, TSH)', 'Blood Test', '🩸',
                 'Safdarjung Hospital', 'Dr. Vikram Singh', '2026-03-10'),
                (6, 1, 'Prescription — General Medicine', 'Prescription', '💊',
                 'AIIMS Delhi', 'Dr. Ananya Patel', '2026-04-02'),
            ]
        )

        conn.commit()
        logger.info("✅ Database seeded successfully with demo data")

    except Exception as e:
        conn.rollback()
        logger.error(f"❌ Seeding failed: {e}")
        raise
    finally:
        conn.close()


if __name__ == '__main__':
    import os
    import sys
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from database.schema import init_db
    init_db()
    seed_database()
    print("✅ Database initialized and seeded!")
