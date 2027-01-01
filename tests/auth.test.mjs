import test from 'node:test';
import assert from 'node:assert/strict';
import { seedUsers, login, registerUser, getCurrentUser } from '../js/auth.js';
import { getData, saveData } from '../js/storage.js';
import { isPasswordHash } from '../js/passwords.js';

const storage = new Map();
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: key => storage.delete(key)
};

test('demo accounts, legacy migration and account lifecycle', async () => {
  await seedUsers();
  assert.ok(getData('users').every(user => isPasswordHash(user.passwordHash) && !('password' in user)));
  assert.equal((await login('student@econplay.vn', '123456')).role, 'student');
  assert.equal(await login('student@econplay.vn', 'wrong'), null);
  saveData('users', [{ id: 9, name: 'Người học', email: 'legacy@example.test', password: 'old-password', role: 'student', status: 'active' }]);
  await seedUsers();
  const migrated = getData('users')[0];
  assert.ok(isPasswordHash(migrated.passwordHash) && !('password' in migrated));
  assert.equal((await login(migrated.email, 'old-password')).id, 9);
  saveData('users', [{ ...migrated, status: 'inactive' }]);
  assert.equal(getCurrentUser(), null);
  assert.equal(await login(migrated.email, 'old-password'), null);
  const student = await registerUser({ name: 'Sinh viên', email: 'new@example.test', password: 'new-password' });
  assert.ok(isPasswordHash(student.user.passwordHash) && !('password' in student.user));
  assert.equal((await login('new@example.test', 'new-password')).role, 'student');
  const teacher = await registerUser({ name: 'Giảng viên', email: 'teacher@example.test', password: 'teacher-password', role: 'teacher' });
  assert.equal(teacher.pendingApproval, true);
  assert.equal((await login('teacher@example.test', 'teacher-password')).pendingApproval, true);
});
