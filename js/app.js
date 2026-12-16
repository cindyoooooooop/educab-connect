const STORAGE_KEY = 'educab_scholars_v1';
const USERS_KEY = 'educab_users_v1';

const DEFAULT_SCHOLARS = [
  { id: 'EC-S-00389', name: 'Ana Lopez', barangay: 'Mamatid', school: 'University of Cabuyao (PnC)', grades: [92, 91, 90], missing: 0, inactiveDays: 2, grant: 'Active', risk: 'Low', note: 'On track' },
  { id: 'EC-S-00401', name: 'Ben Torres', barangay: 'Banlic', school: 'University of Cabuyao (PnC)', grades: [88, 86, 85], missing: 1, inactiveDays: 10, grant: 'Active', risk: 'Low', note: '1 requirement pending' },
  { id: 'EC-S-00412', name: 'Carla Mendoza', barangay: 'Niugan', school: 'Mapúa Malayan Colleges Laguna', grades: [90, 86, 80], missing: 2, inactiveDays: 20, grant: 'Active', risk: 'High', note: 'Sharp grade drop (90 → 86 → 80), 2 missing requirements, inactive for 20 days' },
  { id: 'EC-S-00519', name: 'Dante Ramos', barangay: 'Pulo', school: 'Laguna State Polytechnic University - Los Baños', grades: [84, 79, 75], missing: 2, inactiveDays: 35, grant: 'On probation', risk: 'High', note: 'Grade decline (84 → 79 → 75), 2 missing requirements, inactive for 35 days' },
  { id: 'EC-S-00615', name: 'Elena Bautista', barangay: 'Sala', school: 'University of the Philippines Los Baños', grades: [95, 94, 95], missing: 0, inactiveDays: 1, grant: 'Active', risk: 'Low', note: 'On track' },
  { id: 'EC-S-00688', name: 'Gina Flores', barangay: 'Gulod', school: 'Polytechnic University of the Philippines - Biñan', grades: [82, 78, 72], missing: 3, inactiveDays: 42, grant: 'On probation', risk: 'High', note: 'Sharp grade drop (82 → 78 → 72), 3 missing requirements, inactive for 42 days' },
  { id: 'EC-S-00731', name: 'Juan Dela Cruz', barangay: 'Banlic', school: 'University of Cabuyao (PnC)', grades: [89, 87, 85], missing: 1, inactiveDays: 6, grant: 'Active', risk: 'Medium', note: 'Gradual grade decline (89 → 87 → 85), 1 renewal document pending' },
  { id: 'EC-S-00804', name: 'Felix Navarro', barangay: 'Marinig', school: 'National University (NU) Laguna', grades: [87, 87, 86], missing: 0, inactiveDays: 16, grant: 'Active', risk: 'Medium', note: 'Slight grade dip (87 → 87 → 86), inactive for 16 days' }
];

function getScholars() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SCHOLARS));
    return [...DEFAULT_SCHOLARS];
  }
  return JSON.parse(saved);
}

function saveScholars(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function registerScholarAccount(data) {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  if (users.some(u => u.email.toLowerCase() === data.email.toLowerCase())) {
    return { ok: false, message: 'An account with this email already exists.' };
  }
  users.push(data);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  const scholars = getScholars();
  const nextNum = 805 + scholars.length;
  scholars.unshift({
    id: `EC-S-00${nextNum}`,
    name: data.fullName,
    barangay: data.barangay,
    school: data.school,
    grades: [0, 0, data.initialGwa || 90],
    missing: 1,
    inactiveDays: 0,
    grant: 'Active',
    risk: 'Low',
    note: 'Newly registered applicant • Initial verification pending'
  });
  saveScholars(scholars);
  return { ok: true };
}

function showToast(msg) {
  let toast = document.getElementById('ec-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'ec-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

function riskBadge(risk) {
  if (risk === 'High') return '<span class="badge bad">High</span>';
  if (risk === 'Medium') return '<span class="badge warn">Medium</span>';
  return '<span class="badge good">Low</span>';
}

function grantBadge(grant) {
  if (grant === 'Active') return '<span class="badge good">Active</span>';
  if (grant === 'On probation') return '<span class="badge warn">On probation</span>';
  return '<span class="badge bad">Lost grant</span>';
}

function exportTableToCSV(rows, filename) {
  const headers = ['Scholar ID', 'Name', 'Barangay', 'School (Laguna)', 'Grant Status', 'Latest Grade', 'Risk Level'];
  const csvRows = [
    headers.join(','),
    ...rows.map(s => [
      `"${s.id}"`,
      `"${s.name}"`,
      `"${s.barangay}"`,
      `"${s.school}"`,
      `"${s.grant}"`,
      s.grades[s.grades.length - 1],
      `"${s.risk}"`
    ].join(','))
  ];
  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}