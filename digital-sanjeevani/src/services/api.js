/**
 * Digital Sanjeevani — API Service Layer
 * =======================================
 * Centralized API wrapper for all backend communication.
 * Auto-attaches JWT token, handles errors gracefully,
 * and falls back to mock data if backend is unreachable.
 */

// Use the environment variable if defined, otherwise fallback to the Vite proxy route
const API_BASE = import.meta.env.VITE_API_URL || '/api';

// ── Helper: get auth token from localStorage ──
function getToken() {
  return localStorage.getItem('sanjeevani_token') || '';
}

// ── Helper: make authenticated API request ──
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const token = getToken();

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw { status: response.status, ...data };
    }

    return data;
  } catch (error) {
    if (error.status) throw error;
    // Network error — backend unreachable
    console.warn(`[API] Backend unreachable for ${endpoint}, using fallback`);
    throw { status: 0, error: 'Backend unreachable', offline: true };
  }
}

// ── Auth API ──
export const authAPI = {
  login: (email, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  signup: (userData) =>
    apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  loginOTP: (phone, otp) =>
    apiRequest('/auth/login-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, otp }),
    }),

  forgotPassword: (email) =>
    apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  verifyToken: () => apiRequest('/auth/verify-token', { method: 'POST' }),
};

// ── Home API ──
export const homeAPI = {
  getProfile: () => apiRequest('/home/profile'),
  getStats: () => apiRequest('/home/stats'),
};

// ── Navigation API ──
export const navAPI = {
  getItems: () => apiRequest('/nav/items'),
};

// ── Symptoms API ──
export const symptomsAPI = {
  getAll: () => apiRequest('/symptoms'),
  create: (data) =>
    apiRequest('/symptoms', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getById: (id) => apiRequest(`/symptoms/${id}`),
  delete: (id) => apiRequest(`/symptoms/${id}`, { method: 'DELETE' }),
};

// ── ASHA Dashboard API ──
export const ashaAPI = {
  getPatients: (search = '') =>
    apiRequest(`/asha/patients${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getSlots: () => apiRequest('/asha/slots'),
  createSlot: (data) =>
    apiRequest('/asha/slots', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getSummary: () => apiRequest('/asha/summary'),
};

// ── Patients API ──
export const patientsAPI = {
  getDetail: (id) => apiRequest(`/patients/${id}`),
  saveNotes: (id, note) =>
    apiRequest(`/patients/${id}/notes`, {
      method: 'POST',
      body: JSON.stringify({ note }),
    }),
  getNotes: (id) => apiRequest(`/patients/${id}/notes`),
};

// ── SOS API ──
export const sosAPI = {
  trigger: (data) =>
    apiRequest('/sos/trigger', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getHospitals: () => apiRequest('/sos/hospitals'),
  getContacts: () => apiRequest('/sos/contacts'),
};

// ── Scanner API ──
export const scannerAPI = {
  diagnose: (data) =>
    apiRequest('/scanner/diagnose', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ── Booking API ──
export const bookingAPI = {
  getHospitals: () => apiRequest('/booking/hospitals'),
  getSlots: () => apiRequest('/booking/slots'),
  createBooking: (data) =>
    apiRequest('/booking/book', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getBeds: (hospital = '') =>
    apiRequest(`/booking/beds${hospital ? `?hospital=${encodeURIComponent(hospital)}` : ''}`),
  refreshBeds: () => apiRequest('/booking/beds/refresh', { method: 'POST' }),
};

// ── Appointments API ──
export const appointmentsAPI = {
  getAll: (tab = '') =>
    apiRequest(`/appointments${tab ? `?tab=${tab}` : ''}`),
  update: (id, data) =>
    apiRequest(`/appointments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  cancel: (id) => apiRequest(`/appointments/${id}`, { method: 'DELETE' }),
};

// ── Blood Bank API ──
export const bloodBankAPI = {
  search: (group = '') =>
    apiRequest(`/blood-bank/search${group ? `?group=${encodeURIComponent(group)}` : ''}`),
  registerDonor: (data) =>
    apiRequest('/blood-bank/donate', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  requestBlood: (data) =>
    apiRequest('/blood-bank/request', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getCamps: () => apiRequest('/blood-bank/camps'),
  getStats: () => apiRequest('/blood-bank/stats'),
};

// ── OPD API ──
export const opdAPI = {
  getQueue: (hospital = '') =>
    apiRequest(`/opd/queue${hospital ? `?hospital=${encodeURIComponent(hospital)}` : ''}`),
  getDepartments: () => apiRequest('/opd/departments'),
  getToken: () => apiRequest('/opd/token'),
};

// ── Telemedicine API ──
export const telemedicineAPI = {
  getDoctors: () => apiRequest('/telemedicine/doctors'),
  getHistory: () => apiRequest('/telemedicine/history'),
};

// ── Reports API ──
export const reportsAPI = {
  getAll: (search = '', type = '') => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (type) params.set('type', type);
    const qs = params.toString();
    return apiRequest(`/reports${qs ? `?${qs}` : ''}`);
  },
  getMetrics: () => apiRequest('/reports/metrics'),
  upload: (data) =>
    apiRequest('/reports/upload', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getTypes: () => apiRequest('/reports/types'),
};

// ── Profile API ──
export const profileAPI = {
  get: () => apiRequest('/profile'),
  update: (data) =>
    apiRequest('/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

export default apiRequest;
