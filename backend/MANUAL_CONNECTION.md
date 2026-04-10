# Digital Sanjeevani — Manual Backend Connection Guide

If automatic connection between a frontend page and backend endpoint fails,
follow this step-by-step guide to connect them manually.

---

## Prerequisites

1. Backend running: `python app.py` (at http://localhost:5000)
2. Frontend running: `npm run dev` (at http://localhost:5173)
3. Vite proxy configured in `vite.config.js` (already done)

---

## Connection Workflow (Per Page)

### Step 1: Identify the Missing Route

Run the page scanner to see which endpoints are failing:

```bash
cd backend
python -m scanner.page_scanner --test
```

Look for ❌ marks in the output.

### Step 2: Create the Flask Route

If an endpoint is missing, create it in the appropriate route file:

```python
# backend/routes/<module>.py
from flask import Blueprint, jsonify
from auth.middleware import require_auth

bp = Blueprint('module_name', __name__, url_prefix='/api/module')

@bp.route('/endpoint', methods=['GET'])
@require_auth
def handler():
    return jsonify({'data': 'your data'})
```

### Step 3: Register the Blueprint

Add it to `backend/app.py`:

```python
from routes.module import bp
app.register_blueprint(bp)
```

### Step 4: Connect to SQLite3

```python
from database.schema import query_db, execute_db

# Read
data = query_db("SELECT * FROM TableName WHERE col = ?", [value])

# Write
row_id = execute_db("INSERT INTO TableName (col) VALUES (?)", [value])
```

### Step 5: Test with curl

```bash
# Get auth token first
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"patient@demo.com","password":"any"}'

# Use the token
curl http://localhost:5000/api/your-endpoint \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Step 6: Update Frontend API Call

In the React page, import from the API service:

```javascript
import { yourAPI } from '../services/api'

// In component
useEffect(() => {
  yourAPI.getData()
    .then(data => setState(data))
    .catch(err => console.error(err))
}, [])
```

---

## Page-by-Page Connection Reference

### 1. Login Page (`Login.jsx`)

| Action | Frontend | Backend Endpoint |
|--------|----------|-----------------|
| Email login | `authAPI.login(email, password)` | `POST /api/auth/login` |
| OTP login | `authAPI.loginOTP(phone, otp)` | `POST /api/auth/login-otp` |

**Frontend change needed:** Replace mock `login()` in AuthContext with `authAPI.login()`.

---

### 2. Sign Up Page (`SignUp.jsx`)

| Action | Frontend | Backend Endpoint |
|--------|----------|-----------------|
| Register | `authAPI.signup(userData)` | `POST /api/auth/signup` |

---

### 3. Home Page (`Home.jsx`)

| Action | Frontend | Backend Endpoint |
|--------|----------|-----------------|
| Get profile | `homeAPI.getProfile()` | `GET /api/home/profile` |
| Get stats | `homeAPI.getStats()` | `GET /api/home/stats` |

---

### 4. Symptom Logging (`SymptomLogging.jsx`)

| Action | Frontend | Backend Endpoint |
|--------|----------|-----------------|
| List symptoms | `symptomsAPI.getAll()` | `GET /api/symptoms` |
| Log symptom | `symptomsAPI.create(data)` | `POST /api/symptoms` |

**Frontend change:** Replace `useState(initialSymptoms)` with API fetch.

---

### 5. ASHA Dashboard (`AshaDashboard.jsx`)

| Action | Frontend | Backend Endpoint |
|--------|----------|-----------------|
| Patient list | `ashaAPI.getPatients(search)` | `GET /api/asha/patients` |
| Register slot | `ashaAPI.createSlot(data)` | `POST /api/asha/slots` |
| Summary stats | `ashaAPI.getSummary()` | `GET /api/asha/summary` |

---

### 6. Emergency SOS (`EmergencySOS.jsx`)

| Action | Frontend | Backend Endpoint |
|--------|----------|-----------------|
| Trigger SOS | `sosAPI.trigger(data)` | `POST /api/sos/trigger` |
| Get hospitals | `sosAPI.getHospitals()` | `GET /api/sos/hospitals` |
| Contacts | `sosAPI.getContacts()` | `GET /api/sos/contacts` |

---

### 7. Disease Scanner (`DiseaseScanner.jsx`)

| Action | Frontend | Backend Endpoint |
|--------|----------|-----------------|
| Run scan | `scannerAPI.diagnose(data)` | `POST /api/scanner/diagnose` |

---

### 8. Booking (`Booking.jsx`)

| Action | Frontend | Backend Endpoint |
|--------|----------|-----------------|
| Hospitals | `bookingAPI.getHospitals()` | `GET /api/booking/hospitals` |
| Time slots | `bookingAPI.getSlots()` | `GET /api/booking/slots` |
| Book | `bookingAPI.createBooking(data)` | `POST /api/booking/book` |
| Beds | `bookingAPI.getBeds()` | `GET /api/booking/beds` |

---

### 9. Blood Bank (`BloodBank.jsx`)

| Action | Frontend | Backend Endpoint |
|--------|----------|-----------------|
| Search | `bloodBankAPI.search(group)` | `GET /api/blood-bank/search` |
| Donate | `bloodBankAPI.registerDonor()` | `POST /api/blood-bank/donate` |
| Request | `bloodBankAPI.requestBlood(data)` | `POST /api/blood-bank/request` |
| Camps | `bloodBankAPI.getCamps()` | `GET /api/blood-bank/camps` |

---

### 10. OPD Monitoring (`OPDMonitoring.jsx`)

| Action | Frontend | Backend Endpoint |
|--------|----------|-----------------|
| Queue | `opdAPI.getQueue(hospital)` | `GET /api/opd/queue` |
| Departments | `opdAPI.getDepartments()` | `GET /api/opd/departments` |
| Token | `opdAPI.getToken()` | `GET /api/opd/token` |

**Optional:** Connect SocketIO for real-time updates.

---

### 11. Telemedicine (`Telemedicine.jsx`)

| Action | Frontend | Backend Endpoint |
|--------|----------|-----------------|
| Doctors | `telemedicineAPI.getDoctors()` | `GET /api/telemedicine/doctors` |
| History | `telemedicineAPI.getHistory()` | `GET /api/telemedicine/history` |

---

### 12. Health Reports (`HealthReports.jsx`)

| Action | Frontend | Backend Endpoint |
|--------|----------|-----------------|
| Reports | `reportsAPI.getAll(search, type)` | `GET /api/reports` |
| Metrics | `reportsAPI.getMetrics()` | `GET /api/reports/metrics` |
| Upload | `reportsAPI.upload(data)` | `POST /api/reports/upload` |

---

### 13. Profile (`Profile.jsx`)

| Action | Frontend | Backend Endpoint |
|--------|----------|-----------------|
| Get profile | `profileAPI.get()` | `GET /api/profile` |
| Update | `profileAPI.update(data)` | `PUT /api/profile` |

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| CORS errors | Check `CORS_ORIGINS` in `backend/config.py` |
| 401 Unauthorized | Verify token is being sent in Authorization header |
| 404 Not Found | Check the endpoint is registered as a blueprint |
| Network Error | Verify backend is running on port 5000 |
| Proxy not working | Restart Vite dev server after editing `vite.config.js` |

---

## Quick Test Commands

```bash
# Health check
curl http://localhost:5000/api/health

# Login and get token
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"patient@demo.com","password":"any"}' | python -c "import sys,json; print(json.load(sys.stdin)['token'])")

# Test any protected endpoint
curl http://localhost:5000/api/symptoms -H "Authorization: Bearer $TOKEN"
curl http://localhost:5000/api/profile -H "Authorization: Bearer $TOKEN"
curl http://localhost:5000/api/booking/beds -H "Authorization: Bearer $TOKEN"
```
