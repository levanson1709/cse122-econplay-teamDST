import { getData, saveData, normalizeData } from './storage.js';
import { hashPassword, isPasswordHash, verifyPassword } from './passwords.js';

const DEMO_USERS = [
  { id: 1, name: 'Nguyễn Minh Anh', email: 'student@econplay.vn', passwordHash: 'pbkdf2-sha256$600000$4616e4d05a1b37932df2213f476985d6$11603322e1838961465691d8c1c6d508f67d1e555f0a41d84ce976815b71a433', role: 'student', status: 'active' },
  { id: 2, name: 'Trần Hoàng Nam', email: 'teacher@econplay.vn', passwordHash: 'pbkdf2-sha256$600000$489acc929519e6ea5944e9bf77faa0ea$594114516fdb0498e3d839db16d956ee2a291db4b315c752c73df0d3703b9edb', role: 'teacher', status: 'active' },
  { id: 3, name: 'Lê Thu Hà', email: 'admin@econplay.vn', passwordHash: 'pbkdf2-sha256$600000$8e7bcbac6cb901cdf0e21a9ce8fc5fec$4c020d32be7ef6b63867a023ad9efb00d6c8f16461a700c8d37f48ddce734155', role: 'admin', status: 'active' }
];

export async function seedUsers() {
  const users = getData('users', []);
  if (!users.length) { saveData('users', DEMO_USERS); return; }
  const migrations = await Promise.all(users.filter(user => typeof user.password === 'string').map(async user => {
    try { return { id: user.id, old: user.password, hash: await hashPassword(user.password) }; }
    catch { return null; }
  }));
  if (!migrations.some(Boolean)) return;
  const latest = getData('users', []);
  saveData('users', latest.map(user => {
    const migration = migrations.find(item => item && item.id === user.id && item.old === user.password);
    if (!migration) return user;
    const { password, ...rest } = user;
    return { ...rest, passwordHash: migration.hash };
  }));
}

export function getCurrentUser() {
  try {
    const session = normalizeData(JSON.parse(localStorage.getItem('econplay_currentUser')));
    if (!session) return null;
    const user = getData('users', []).find(item => item.id === session.id && item.status === 'active');
    if (!user) return null;
    return { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar || '' };
  } catch { return null; }
}

export async function login(email, password) {
  const normalizedEmail = email.normalize('NFC');
  const candidate = getData('users', []).find(item => item.email.toLowerCase() === normalizedEmail.toLowerCase());
  if (!candidate) return null;
  if (!isPasswordHash(candidate.passwordHash)) throw new Error('Chưa thể chuyển mật khẩu cũ. Hãy mở trang qua HTTPS hoặc localhost.');
  if (!await verifyPassword(password, candidate.passwordHash)) return null;
  const latest = getData('users', []).find(item => item.id === candidate.id && item.passwordHash === candidate.passwordHash);
  if (latest?.role === 'teacher' && latest.status === 'pending') return { pendingApproval: true };
  const user = latest?.status === 'active' ? latest : null;
  if (!user) return null;
  const sessionUser = { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar || '' };
  localStorage.setItem('econplay_currentUser', JSON.stringify(normalizeData(sessionUser)));
  return sessionUser;
}

export async function registerUser({ name, email, password, role = 'student' }) {
  name = name.normalize('NFC');
  email = email.normalize('NFC');
  if (!['student', 'teacher'].includes(role)) return { error: 'Vai trò đăng ký không hợp lệ.' };
  let users = getData('users', []);
  if (users.some(user => user.email.toLowerCase() === email.toLowerCase())) return { error: 'Email này đã được đăng ký.' };
  const passwordHash = await hashPassword(password);
  users = getData('users', []);
  if (users.some(user => user.email.toLowerCase() === email.toLowerCase())) return { error: 'Email này đã được đăng ký.' };
  const user = { id: Math.max(0, ...users.map(item => item.id)) + 1, name, email, passwordHash, role, status: role === 'teacher' ? 'pending' : 'active', avatar: '', phone: '' };
  saveData('users', [...users, user]);
  return { user, pendingApproval: role === 'teacher' };
}

export function dashboardForRole(role) {
  const destinations = { student: 'student-dashboard.html', teacher: 'teacher-dashboard.html', admin: 'admin-dashboard.html' };
  return destinations[role] || 'index.html';
}

export function logout() { localStorage.removeItem('econplay_currentUser'); window.location.href = 'index.html'; }
