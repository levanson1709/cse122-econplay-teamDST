import { getData, normalizeData, normalizeText, updateRecord } from './storage.js';

const ROLE_NAMES = { student: 'Sinh viên', teacher: 'Giảng viên', admin: 'Quản trị viên' };
const FALLBACK_AVATAR = /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/i;
let accountMenuEventsBound = false;

function escapeHtml(value) {
  return normalizeText(String(value ?? '')).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function initials(name) {
  const parts = normalizeText(String(name || 'EconPlay')).trim().split(/\s+/).filter(Boolean);
  return escapeHtml(parts.length > 1 ? `${parts[0][0]}${parts.at(-1)[0]}` : parts[0].slice(0, 2)).toLocaleUpperCase('vi');
}

function avatarMarkup(user, className = '') {
  const image = typeof user.avatar === 'string' && FALLBACK_AVATAR.test(user.avatar)
    ? `<img src="${user.avatar}" alt="" class="${className}">`
    : `<span class="${className} avatar-initials" aria-hidden="true">${initials(user.name)}</span>`;
  return image;
}

export function accountMenuMarkup(user) {
  if (!user) return '';
  return `<div class="account-menu"><button class="account-trigger" id="account-menu-toggle" type="button" aria-expanded="false" aria-controls="account-dropdown" aria-label="Mở hồ sơ ${escapeHtml(user.name)}">${avatarMarkup(user, 'account-avatar')}</button><div class="account-dropdown" id="account-dropdown" hidden><div class="account-summary">${avatarMarkup(user, 'account-avatar account-avatar-large')}<div><strong>${escapeHtml(user.name)}</strong><span>${escapeHtml(user.email)}</span><small>${escapeHtml(ROLE_NAMES[user.role] || 'Người dùng')}</small></div></div><a href="profile.html">Hồ sơ cá nhân</a><a href="profile.html#edit-profile">Chỉnh sửa thông tin</a><button id="logout-button" type="button">Đăng xuất</button></div></div>`;
}

export function setupAccountMenu() {
  const toggle = document.querySelector('#account-menu-toggle');
  const dropdown = document.querySelector('#account-dropdown');
  if (!toggle || !dropdown) return;
  toggle.addEventListener('click', event => {
    event.stopPropagation();
    dropdown.hidden = !dropdown.hidden;
    toggle.setAttribute('aria-expanded', String(!dropdown.hidden));
  });
  if (accountMenuEventsBound) return;
  accountMenuEventsBound = true;
  document.addEventListener('click', event => {
    if (event.target.closest('.account-menu')) return;
    const activeToggle = document.querySelector('#account-menu-toggle');
    const activeDropdown = document.querySelector('#account-dropdown');
    if (activeToggle && activeDropdown) { activeDropdown.hidden = true; activeToggle.setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const activeToggle = document.querySelector('#account-menu-toggle');
    const activeDropdown = document.querySelector('#account-dropdown');
    if (activeToggle && activeDropdown) { activeDropdown.hidden = true; activeToggle.setAttribute('aria-expanded', 'false'); activeToggle.focus(); }
  });
}

function currentUser() {
  try { return normalizeData(JSON.parse(localStorage.getItem('econplay_currentUser'))) || null; } catch { return null; }
}

export function setupProfilePage() {
  const form = document.querySelector('#profile-form');
  if (!form) return;
  const session = currentUser();
  if (!session) { window.location.replace('login.html'); return; }
  const user = getData('users', []).find(item => String(item.id) === String(session.id));
  if (!user) { window.location.replace('login.html'); return; }

  const feedback = document.querySelector('#profile-feedback');
  const preview = document.querySelector('#profile-avatar-preview');
  const fileInput = form.elements.avatarFile;
  let avatar = user.avatar || '';
  const setAvatarPreview = () => {
    preview.innerHTML = avatar && FALLBACK_AVATAR.test(avatar)
      ? `<img src="${avatar}" alt="Ảnh đại diện xem trước">`
      : `<span>${initials(form.elements.name.value)}</span>`;
  };
  const fillForm = () => {
    form.elements.name.value = user.name || '';
    form.elements.email.value = user.email || '';
    form.elements.phone.value = user.phone || '';
    form.elements.role.value = ROLE_NAMES[user.role] || 'Người dùng';
    avatar = user.avatar || '';
    fileInput.value = '';
    feedback.textContent = '';
    feedback.className = 'form-message';
    setAvatarPreview();
  };
  form.elements.name.addEventListener('input', setAvatarPreview);
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type) || file.size > 1024 * 1024) {
      fileInput.value = '';
      feedback.textContent = 'Chọn ảnh PNG, JPEG, WebP hoặc GIF nhỏ hơn 1 MB.';
      feedback.className = 'form-message error';
      return;
    }
    const reader = new FileReader();
    reader.addEventListener('load', () => { avatar = String(reader.result || ''); setAvatarPreview(); });
    reader.addEventListener('error', () => { feedback.textContent = 'Không đọc được ảnh. Hãy thử tệp khác.'; feedback.className = 'form-message error'; });
    reader.readAsDataURL(file);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = normalizeText(form.elements.name.value.trim());
    const email = normalizeText(form.elements.email.value.trim());
    const phone = normalizeText(form.elements.phone.value.trim());
    if (name.length < 2) { feedback.textContent = 'Họ tên cần có ít nhất 2 ký tự.'; feedback.className = 'form-message error'; return; }
    if (!/^\S+@\S+\.\S+$/.test(email)) { feedback.textContent = 'Email chưa đúng định dạng.'; feedback.className = 'form-message error'; return; }
    if (phone && !/^\+?[0-9().\s-]{7,20}$/.test(phone)) { feedback.textContent = 'Số điện thoại chưa đúng định dạng.'; feedback.className = 'form-message error'; return; }
    const users = getData('users', []);
    if (users.some(item => String(item.id) !== String(user.id) && item.email.toLowerCase() === email.toLowerCase())) {
      feedback.textContent = 'Email này đã được tài khoản khác sử dụng.'; feedback.className = 'form-message error'; return;
    }
    try {
      const updated = updateRecord('users', { ...user, name, email, phone, avatar });
      user.name = updated.name; user.email = updated.email; user.phone = updated.phone; user.avatar = updated.avatar;
      localStorage.setItem('econplay_currentUser', JSON.stringify(normalizeData({ id: user.id, name, email, role: user.role, avatar })));
      document.dispatchEvent(new CustomEvent('econplay:user-updated'));
      feedback.textContent = 'Thông tin hồ sơ đã được lưu.';
      feedback.className = 'form-message success';
    } catch (error) {
      feedback.textContent = 'Không lưu được hồ sơ trên trình duyệt này. Hãy thử ảnh nhỏ hơn hoặc kiểm tra dung lượng lưu trữ.';
      feedback.className = 'form-message error';
    }
  });
  document.querySelector('#profile-cancel').addEventListener('click', () => { fillForm(); window.location.hash = ''; });
  fillForm();
}
