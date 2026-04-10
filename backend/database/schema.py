"""
SQLite3 Database Schema & Migrations for Digital Sanjeevani.
Creates all tables on first run; safe to call multiple times.
"""

import sqlite3
import os
import logging

logger = logging.getLogger(__name__)

SCHEMA_SQL = """
-- ============================================================
-- Users table (synced with Firebase UID)
-- ============================================================
CREATE TABLE IF NOT EXISTS Users (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    firebase_uid    TEXT UNIQUE,
    name            TEXT NOT NULL,
    email           TEXT UNIQUE,
    phone           TEXT,
    role            TEXT NOT NULL CHECK(role IN ('patient', 'asha', 'doctor')),
    blood_group     TEXT DEFAULT 'O+',
    location        TEXT DEFAULT 'India',
    specialization  TEXT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Symptoms logged by patients
-- ============================================================
CREATE TABLE IF NOT EXISTS Symptoms (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL,
    name            TEXT NOT NULL,
    description     TEXT,
    severity        TEXT CHECK(severity IN ('mild', 'moderate', 'high')),
    date            TEXT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- ============================================================
-- ASHA worker appointment slots
-- ============================================================
CREATE TABLE IF NOT EXISTS Slots (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    asha_id         INTEGER NOT NULL,
    patient_id      INTEGER,
    patient_name    TEXT,
    date            TEXT NOT NULL,
    time            TEXT NOT NULL,
    location        TEXT,
    status          TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'active', 'completed')),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (asha_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (patient_id) REFERENCES Users(id) ON DELETE SET NULL
);

-- ============================================================
-- Hospital bookings / appointments
-- ============================================================
CREATE TABLE IF NOT EXISTS Bookings (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL,
    hospital        TEXT NOT NULL,
    department      TEXT,
    doctor          TEXT,
    date            TEXT NOT NULL,
    time            TEXT NOT NULL,
    status          TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- ============================================================
-- Bed availability per hospital
-- ============================================================
CREATE TABLE IF NOT EXISTS BedAvailability (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    hospital        TEXT NOT NULL,
    bed_type        TEXT NOT NULL,
    available       INTEGER DEFAULT 0,
    total           INTEGER DEFAULT 0,
    status          TEXT DEFAULT 'available' CHECK(status IN ('available', 'warning', 'full'))
);

-- ============================================================
-- Blood bank / centers
-- ============================================================
CREATE TABLE IF NOT EXISTS BloodBank (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    name            TEXT NOT NULL,
    address         TEXT,
    phone           TEXT,
    blood_groups    TEXT,
    distance        TEXT
);

-- ============================================================
-- Blood donation requests
-- ============================================================
CREATE TABLE IF NOT EXISTS BloodRequests (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL,
    blood_group     TEXT NOT NULL,
    hospital        TEXT,
    status          TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'fulfilled', 'cancelled')),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- ============================================================
-- Donation camps
-- ============================================================
CREATE TABLE IF NOT EXISTS DonationCamps (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    name            TEXT NOT NULL,
    date            TEXT,
    venue           TEXT,
    organizer       TEXT
);

-- ============================================================
-- OPD queue tracking
-- ============================================================
CREATE TABLE IF NOT EXISTS OPDQueue (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    hospital        TEXT NOT NULL,
    department      TEXT NOT NULL,
    doctor          TEXT,
    current_token   INTEGER DEFAULT 0,
    total_waiting   INTEGER DEFAULT 0,
    status          TEXT DEFAULT 'active' CHECK(status IN ('active', 'break', 'closed'))
);

-- ============================================================
-- Hospitals (for SOS, booking, etc.)
-- ============================================================
CREATE TABLE IF NOT EXISTS Hospitals (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    name            TEXT NOT NULL,
    lat             REAL,
    lng             REAL,
    type            TEXT DEFAULT 'hospital',
    distance        TEXT,
    address         TEXT,
    phone           TEXT
);

-- ============================================================
-- SOS alerts
-- ============================================================
CREATE TABLE IF NOT EXISTS SOSAlerts (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL,
    latitude        REAL,
    longitude       REAL,
    message         TEXT,
    share_location  BOOLEAN DEFAULT 0,
    status          TEXT DEFAULT 'active' CHECK(status IN ('active', 'responded', 'resolved')),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- ============================================================
-- Patient records (extended info for ASHA dashboard)
-- ============================================================
CREATE TABLE IF NOT EXISTS PatientRecords (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER,
    name            TEXT NOT NULL,
    age             INTEGER,
    gender          TEXT,
    village         TEXT,
    phone           TEXT,
    blood_group     TEXT,
    asha_worker     TEXT,
    status          TEXT DEFAULT 'active' CHECK(status IN ('active', 'pending', 'completed')),
    last_visit      TEXT,
    allergies       TEXT,
    conditions      TEXT,
    medications     TEXT,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE SET NULL
);

-- ============================================================
-- Telemedicine doctors
-- ============================================================
CREATE TABLE IF NOT EXISTS Doctors (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    name            TEXT NOT NULL,
    specialty       TEXT,
    rating          REAL DEFAULT 0.0,
    online          BOOLEAN DEFAULT 0
);

-- ============================================================
-- Consultation history
-- ============================================================
CREATE TABLE IF NOT EXISTS Consultations (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL,
    doctor          TEXT,
    date            TEXT,
    duration        TEXT,
    diagnosis       TEXT,
    has_prescription BOOLEAN DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- ============================================================
-- Health reports
-- ============================================================
CREATE TABLE IF NOT EXISTS HealthReports (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL,
    title           TEXT NOT NULL,
    type            TEXT,
    icon            TEXT DEFAULT '📎',
    hospital        TEXT,
    doctor          TEXT,
    date            TEXT,
    file_path       TEXT,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- ============================================================
-- ASHA worker notes for patients
-- ============================================================
CREATE TABLE IF NOT EXISTS AshaNote (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    asha_id         INTEGER NOT NULL,
    patient_id      INTEGER NOT NULL,
    note            TEXT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (asha_id) REFERENCES Users(id) ON DELETE CASCADE
);
"""


def get_db_path():
    """Get the database file path."""
    from config import Config
    db_dir = os.path.dirname(Config.DATABASE_PATH)
    os.makedirs(db_dir, exist_ok=True)
    return Config.DATABASE_PATH


def get_connection():
    """Get a SQLite3 database connection."""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    """Initialize the database with the schema."""
    conn = get_connection()
    try:
        conn.executescript(SCHEMA_SQL)
        conn.commit()
        logger.info("✅ Database schema initialized successfully")
    except Exception as e:
        logger.error(f"❌ Database initialization failed: {e}")
        raise
    finally:
        conn.close()


def query_db(query, args=(), one=False):
    """Execute a query and return results as list of dicts."""
    conn = get_connection()
    try:
        cur = conn.execute(query, args)
        rv = [dict(row) for row in cur.fetchall()]
        conn.commit()
        return (rv[0] if rv else None) if one else rv
    finally:
        conn.close()


def execute_db(query, args=()):
    """Execute a write query and return lastrowid."""
    conn = get_connection()
    try:
        cur = conn.execute(query, args)
        conn.commit()
        return cur.lastrowid
    finally:
        conn.close()
