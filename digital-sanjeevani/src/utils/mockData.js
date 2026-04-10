export const symptoms = [
  { id: 1, name: 'Headache', severity: 'moderate', date: '2026-04-09', description: 'Persistent dull pain in the frontal area' },
  { id: 2, name: 'Fever', severity: 'high', date: '2026-04-08', description: 'Temperature recorded at 101.2°F' },
  { id: 3, name: 'Cough', severity: 'mild', date: '2026-04-07', description: 'Dry cough, occasional' },
  { id: 4, name: 'Fatigue', severity: 'moderate', date: '2026-04-06', description: 'General tiredness and low energy' },
]

export const patients = [
  { id: 1, name: 'Amit Kumar', age: 45, village: 'Rampur', status: 'active', lastVisit: '2026-04-08' },
  { id: 2, name: 'Sunita Devi', age: 32, village: 'Lakshmipur', status: 'completed', lastVisit: '2026-04-07' },
  { id: 3, name: 'Ravi Shankar', age: 58, village: 'Gopalpur', status: 'pending', lastVisit: '2026-04-05' },
  { id: 4, name: 'Meera Bai', age: 28, village: 'Chandrapur', status: 'active', lastVisit: '2026-04-09' },
  { id: 5, name: 'Dinesh Yadav', age: 67, village: 'Sunderpur', status: 'pending', lastVisit: '2026-04-03' },
]

export const hospitals = [
  { id: 1, name: 'AIIMS Delhi', lat: 28.5672, lng: 77.2100, type: 'hospital', distance: '2.3 km' },
  { id: 2, name: 'Safdarjung Hospital', lat: 28.5685, lng: 77.2065, type: 'hospital', distance: '3.1 km' },
  { id: 3, name: 'Max Super Specialty', lat: 28.5590, lng: 77.2190, type: 'hospital', distance: '4.5 km' },
]

export const bloodBanks = [
  { id: 1, name: 'Red Cross Blood Bank', address: 'Connaught Place, Delhi', groups: ['A+', 'B+', 'O+', 'AB+'], distance: '1.2 km', phone: '+91-11-23456789' },
  { id: 2, name: 'Rotary Blood Bank', address: 'Tughlakabad, Delhi', groups: ['A+', 'A-', 'O+', 'O-'], distance: '3.5 km', phone: '+91-11-23456790' },
  { id: 3, name: 'Lions Blood Bank', address: 'Rohini, Delhi', groups: ['B+', 'B-', 'AB+', 'O+'], distance: '5.8 km', phone: '+91-11-23456791' },
  { id: 4, name: 'Govt Blood Bank LHMC', address: 'Ajmeri Gate, Delhi', groups: ['A+', 'B+', 'O+', 'O-', 'AB+', 'AB-'], distance: '2.1 km', phone: '+91-11-23456792' },
]

export const donationCamps = [
  { id: 1, name: 'World Blood Donor Day Camp', date: '2026-04-15', venue: 'Community Hall, Saket', organizer: 'Red Cross Society' },
  { id: 2, name: 'Youth Blood Drive', date: '2026-04-20', venue: 'Delhi University Campus', organizer: 'NSS Delhi' },
  { id: 3, name: 'Corporate Donation Camp', date: '2026-04-25', venue: 'Cyber Hub, Gurugram', organizer: 'Rotary Club' },
]

export const opdDepartments = [
  { id: 1, department: 'General Medicine', doctor: 'Dr. Ananya Patel', currentToken: 47, totalWaiting: 8, status: 'active' },
  { id: 2, department: 'Orthopedics', doctor: 'Dr. Rajesh Kumar', currentToken: 23, totalWaiting: 5, status: 'active' },
  { id: 3, department: 'Pediatrics', doctor: 'Dr. Sneha Gupta', currentToken: 15, totalWaiting: 3, status: 'break' },
  { id: 4, department: 'ENT', doctor: 'Dr. Vikram Singh', currentToken: 31, totalWaiting: 6, status: 'active' },
  { id: 5, department: 'Dermatology', doctor: 'Dr. Priya Sharma', currentToken: 12, totalWaiting: 2, status: 'closed' },
]

export const bedAvailability = [
  { type: 'ICU', available: 3, total: 20, status: 'available' },
  { type: 'General Ward', available: 12, total: 50, status: 'available' },
  { type: 'Emergency', available: 1, total: 10, status: 'warning' },
  { type: 'Pediatric', available: 0, total: 15, status: 'full' },
]

export const timeSlots = ['9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM']

export const emergencyContacts = [
  { label: 'Ambulance', number: '108', icon: '🚑' },
  { label: 'Police', number: '100', icon: '🚔' },
  { label: 'Fire', number: '101', icon: '🚒' },
  { label: 'Women Helpline', number: '1091', icon: '👩' },
]
