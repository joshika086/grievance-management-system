// Reusable browser localStorage utilities for CivicResolve (Frontend-Only Demo)

export const STORAGE_KEYS = {
  USERS: 'civicresolve_users_v1',
  SESSION: 'civicresolve_session_v1',
  DEPARTMENTS: 'civicresolve_departments_v1',
  COMPLAINTS: 'civicresolve_complaints_v1',
  NOTIFICATIONS: 'civicresolve_notifications_v1',
  COUNTER: 'civicresolve_complaint_counter_v1',
};

export const DEMO_CITIZEN = {
  id: 1,
  fullName: 'Arun Kumar',
  email: 'citizen@civicresolve.demo',
  mobileNumber: '9876543210',
  password: 'Password123',
  role: 'CITIZEN',
};

export const DEMO_ADMIN = {
  id: 2,
  fullName: 'Municipal Administrator',
  email: 'admin@civicresolve.demo',
  mobileNumber: '9000000000',
  password: 'Admin123',
  role: 'ADMIN',
};

const SEED_DEPARTMENTS = [
  {
    id: 1,
    name: 'Water Department',
    code: 'WATER',
    description: 'Handles water leakage, pipeline bursts, low water pressure, and drinking water supply issues.',
    contactEmail: 'water@civicresolve.demo',
    active: true,
  },
  {
    id: 2,
    name: 'Electricity Department',
    code: 'ELECTRICITY',
    description: 'Handles streetlight failures, power outages, damaged cables, and transformer issues.',
    contactEmail: 'electricity@civicresolve.demo',
    active: true,
  },
  {
    id: 3,
    name: 'Road and Transport Department',
    code: 'ROAD_TRANSPORT',
    description: 'Handles road damage, potholes, broken footpaths, traffic signals, and public bus stops.',
    contactEmail: 'roads@civicresolve.demo',
    active: true,
  },
  {
    id: 4,
    name: 'Sanitation Department',
    code: 'SANITATION',
    description: 'Handles garbage collection, street cleaning, overflowing bins, and public hygiene complaints.',
    contactEmail: 'sanitation@civicresolve.demo',
    active: true,
  },
  {
    id: 5,
    name: 'Drainage Department',
    code: 'DRAINAGE',
    description: 'Handles blocked drains, sewage overflow, waterlogging, and stormwater drain repairs.',
    contactEmail: 'drainage@civicresolve.demo',
    active: true,
  },
  {
    id: 6,
    name: 'Waste Management Department',
    code: 'WASTE',
    description: 'Handles waste segregation, bulk dumping, recycling centers, and compost pickups.',
    contactEmail: 'waste@civicresolve.demo',
    active: true,
  },
];

function hoursAgoIso(hours) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

const SEED_COMPLAINTS = [
  {
    id: 1,
    grievanceCode: 'CR-2026-1001',
    title: 'Water pipeline leakage near Anna Nagar Bus Stop',
    description: 'Continuous drinking water leakage from the main underground pipe has flooded part of the footpath for two days.',
    location: 'Anna Nagar, Ward 12',
    address: '2nd Avenue, near Anna Nagar Bus Stop, Chennai',
    category: 'Water Supply',
    suggestedCategory: 'Water Supply',
    suggestedDepartment: 'Water Department',
    suggestedPriority: 'HIGH',
    classificationReason: 'Matched keywords: water, leakage, pipeline.',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    imageUrl: '',
    citizenId: DEMO_CITIZEN.id,
    citizenName: DEMO_CITIZEN.fullName,
    citizenEmail: DEMO_CITIZEN.email,
    citizenMobile: DEMO_CITIZEN.mobileNumber,
    departmentId: 1,
    departmentName: 'Water Department',
    createdAt: hoursAgoIso(72),
    updatedAt: hoursAgoIso(12),
    history: [
      {
        id: 102,
        status: 'IN_PROGRESS',
        remarks: 'Repair crew dispatched with replacement valve.',
        updatedByName: DEMO_ADMIN.fullName,
        createdAt: hoursAgoIso(12),
      },
      {
        id: 101,
        status: 'PENDING',
        remarks: 'Complaint submitted by citizen.',
        updatedByName: DEMO_CITIZEN.fullName,
        createdAt: hoursAgoIso(72),
      },
    ],
  },
  {
    id: 2,
    grievanceCode: 'CR-2026-1002',
    title: 'Streetlight failure on Gandhi Main Road',
    description: 'Four consecutive streetlights are not working after 7 PM, making the stretch unsafe for pedestrians.',
    location: 'Adyar, Ward 28',
    address: 'Gandhi Main Road, opposite City Library, Chennai',
    category: 'Street Lighting',
    suggestedCategory: 'Street Lighting',
    suggestedDepartment: 'Electricity Department',
    suggestedPriority: 'MEDIUM',
    classificationReason: 'Matched keywords: streetlight, failure.',
    priority: 'MEDIUM',
    status: 'PENDING',
    imageUrl: '',
    citizenId: DEMO_CITIZEN.id,
    citizenName: DEMO_CITIZEN.fullName,
    citizenEmail: DEMO_CITIZEN.email,
    citizenMobile: DEMO_CITIZEN.mobileNumber,
    departmentId: 2,
    departmentName: 'Electricity Department',
    createdAt: hoursAgoIso(24),
    updatedAt: hoursAgoIso(24),
    history: [
      {
        id: 201,
        status: 'PENDING',
        remarks: 'Complaint submitted by citizen.',
        updatedByName: DEMO_CITIZEN.fullName,
        createdAt: hoursAgoIso(24),
      },
    ],
  },
  {
    id: 3,
    grievanceCode: 'CR-2026-1003',
    title: 'Uncollected garbage bins near Lake View Street',
    description: 'Garbage collection van has not visited for three days and the street bins are overflowing.',
    location: 'Velachery, Ward 41',
    address: '14 Lake View Street, Velachery, Chennai',
    category: 'Garbage Collection',
    suggestedCategory: 'Garbage Collection',
    suggestedDepartment: 'Sanitation Department',
    suggestedPriority: 'MEDIUM',
    classificationReason: 'Matched keywords: garbage, collection, bins.',
    priority: 'MEDIUM',
    status: 'RESOLVED',
    imageUrl: '',
    citizenId: DEMO_CITIZEN.id,
    citizenName: DEMO_CITIZEN.fullName,
    citizenEmail: DEMO_CITIZEN.email,
    citizenMobile: DEMO_CITIZEN.mobileNumber,
    departmentId: 4,
    departmentName: 'Sanitation Department',
    createdAt: hoursAgoIso(140),
    updatedAt: hoursAgoIso(40),
    history: [
      {
        id: 303,
        status: 'RESOLVED',
        remarks: 'Garbage cleared and regular pickup schedule restored.',
        updatedByName: DEMO_ADMIN.fullName,
        createdAt: hoursAgoIso(40),
      },
      {
        id: 302,
        status: 'IN_PROGRESS',
        remarks: 'Sanitation team assigned for morning clearance.',
        updatedByName: DEMO_ADMIN.fullName,
        createdAt: hoursAgoIso(90),
      },
      {
        id: 301,
        status: 'PENDING',
        remarks: 'Complaint submitted by citizen.',
        updatedByName: DEMO_CITIZEN.fullName,
        createdAt: hoursAgoIso(140),
      },
    ],
  },
];

const SEED_NOTIFICATIONS = [
  {
    id: 1,
    userId: DEMO_CITIZEN.id,
    grievanceId: 1,
    grievanceCode: 'CR-2026-1001',
    title: 'Status Updated: CR-2026-1001',
    message: 'Repair crew dispatched with replacement valve.',
    read: false,
    createdAt: hoursAgoIso(12),
  },
  {
    id: 2,
    userId: DEMO_CITIZEN.id,
    grievanceId: 3,
    grievanceCode: 'CR-2026-1003',
    title: 'Resolved: CR-2026-1003',
    message: 'Garbage cleared and regular pickup schedule restored.',
    read: true,
    createdAt: hoursAgoIso(40),
  },
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function initializeStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    writeJson(STORAGE_KEYS.USERS, [DEMO_CITIZEN, DEMO_ADMIN]);
  }
  if (!localStorage.getItem(STORAGE_KEYS.DEPARTMENTS)) {
    writeJson(STORAGE_KEYS.DEPARTMENTS, SEED_DEPARTMENTS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.COMPLAINTS)) {
    writeJson(STORAGE_KEYS.COMPLAINTS, SEED_COMPLAINTS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    writeJson(STORAGE_KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.COUNTER)) {
    localStorage.setItem(STORAGE_KEYS.COUNTER, '1003');
  }
}

// Users & Session
export function getUsers() {
  initializeStorage();
  return readJson(STORAGE_KEYS.USERS, []);
}

export function saveUsers(users) {
  writeJson(STORAGE_KEYS.USERS, users);
}

export function getSession() {
  initializeStorage();
  return readJson(STORAGE_KEYS.SESSION, null);
}

export function saveSession(session) {
  if (session) {
    writeJson(STORAGE_KEYS.SESSION, session);
  } else {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }
}

// Departments
export function getDepartments() {
  initializeStorage();
  return readJson(STORAGE_KEYS.DEPARTMENTS, []);
}

export function saveDepartments(departments) {
  writeJson(STORAGE_KEYS.DEPARTMENTS, departments);
}

// Ensure every complaint has a valid priority: HIGH, MEDIUM, or LOW (default: MEDIUM)
export function normalizePriority(priority) {
  const value = String(priority || '').trim().toUpperCase();
  if (value === 'HIGH' || value === 'CRITICAL') return 'HIGH';
  if (value === 'LOW') return 'LOW';
  return 'MEDIUM';
}

// Complaints
export function getComplaints() {
  initializeStorage();
  const list = readJson(STORAGE_KEYS.COMPLAINTS, []);
  return list.map((complaint) => ({
    ...complaint,
    priority: normalizePriority(complaint.priority),
  }));
}

export function saveComplaints(complaints) {
  writeJson(STORAGE_KEYS.COMPLAINTS, complaints);
}

export function generateComplaintCode() {
  initializeStorage();
  const current = Number(localStorage.getItem(STORAGE_KEYS.COUNTER) || '1000');
  const next = current + 1;
  localStorage.setItem(STORAGE_KEYS.COUNTER, String(next));
  const year = new Date().getFullYear();
  return `CR-${year}-${next}`;
}

// Notifications
export function getNotifications() {
  initializeStorage();
  return readJson(STORAGE_KEYS.NOTIFICATIONS, []);
}

export function saveNotifications(notifications) {
  writeJson(STORAGE_KEYS.NOTIFICATIONS, notifications);
}

export function addNotification({ userId, grievanceId, grievanceCode, title, message }) {
  const list = getNotifications();
  const newItem = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    userId,
    grievanceId,
    grievanceCode,
    title,
    message,
    read: false,
    createdAt: new Date().toISOString(),
  };
  saveNotifications([newItem, ...list]);
  return newItem;
}

export function toPublicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    mobileNumber: user.mobileNumber,
    role: user.role,
  };
}
