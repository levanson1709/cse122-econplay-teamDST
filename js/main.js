import { seedUsers, getCurrentUser, login, registerUser, dashboardForRole, logout } from './auth.js';
import { setupGraph } from './graph.js';
import { setupSimulation } from './simulation.js';
import { setupExercise, renderResults } from './exercise.js';
import { normalizeText } from './storage.js';
import { setupTeacher } from './teacher.js';
import { setupAdmin } from './admin.js';
import { setupStudentDashboard } from './dashboard.js';
import { setupLearning } from './learning.js';

seedUsers();

const page = document.body.dataset.page;

function renderHeader() {
  const target = document.querySelector('[data-component="header"]');
  if (!target) return;
  const user = getCurrentUser();
  const learningLinks = user?.role === 'student' ? `<a href="student-dashboard.html">Tổng quan</a><a href="student-courses.html">Giáo trình</a><a href="student-graph.html">Biểu đồ</a><a href="student-market-sim.html">Mô phỏng</a><a href="student-exercise.html">Bài tập</a><a href="student-result.html">Kết quả</a>` : '';
  const teacherLinks = user?.role === 'teacher' ? '<a href="teacher-concept-manage.html">Khái niệm</a><a href="teacher-sim-build.html">Mô phỏng</a><a href="teacher-exercise-build.html">Bài tập</a><a href="teacher-grading.html">Chấm bài</a>' : '';
  const adminLinks = user?.role === 'admin' ? '<a href="admin-user-management.html">Người dùng</a><a href="admin-config.html">Cấu hình</a>' : '';
  const guestLinks = user ? '' : `<a class="${page === 'home' ? 'active' : ''}" href="index.html">Trang chủ</a><a class="${page === 'about' ? 'active' : ''}" href="about.html">Giới thiệu</a><a class="${page === 'preview' ? 'active' : ''}" href="visitor-preview.html">Khám phá</a>`;
  target.innerHTML = normalizeText(`<header class="site-header"><div class="container header-inner"><a class="brand" href="${user ? dashboardForRole(user.role) : 'index.html'}"><span class="brand-mark">E</span><span>Econ<span>Play</span></span></a><nav class="main-nav" aria-label="Điều hướng chính">${guestLinks}${learningLinks}${teacherLinks}${adminLinks}</nav><div class="header-actions">${user ? `<a class="text-button" href="${dashboardForRole(user.role)}">Dashboard</a><button class="button button-primary" id="logout-button" type="button">Đăng xuất</button>` : '<a class="text-button" href="login.html">Đăng nhập</a><a class="button button-primary" href="register.html">Đăng ký <span>→</span></a>'}</div><button class="mobile-menu" id="mobile-menu" type="button" aria-label="Mở menu">☰</button></div></header>`);
  document.querySelector('#logout-button')?.addEventListener('click', logout);
  document.querySelector('#mobile-menu')?.addEventListener('click', () => { document.querySelector('.main-nav').classList.toggle('open'); document.querySelector('.header-actions').classList.toggle('open'); });
}

function protectRolePage() {
  const requiredRole = document.body.dataset.roleOnly;
  if (!requiredRole) return;
  const user = getCurrentUser();
  if (!user) { window.location.href = 'login.html'; return; }
  if (user.role !== requiredRole) window.location.href = dashboardForRole(user.role);
}

function protectStudentPage() {
  if (!document.body.dataset.studentOnly) return;
  const user = getCurrentUser();
  if (!user) { window.location.href = 'login.html'; return; }
  if (user.role !== 'student' && user.role !== 'admin') window.location.href = dashboardForRole(user.role);
}

function renderFooter() {
  const target = document.querySelector('[data-component="footer"]');
  if (target) target.innerHTML = normalizeText('<footer class="site-footer"><div class="container footer-inner"><span class="footer-copy">© 2026 EconPlay · Học để hiểu sâu hơn.</span><div class="footer-links"><a href="about.html">Về EconPlay</a><a href="visitor-preview.html">Khám phá</a><a href="login.html">Đăng nhập</a></div></div></footer>');
}

function showError(form, field, message) { const input = form.elements[field]; input?.classList.add('invalid'); const error = form.querySelector(`[data-error-for="${field}"]`); if (error) error.textContent = message; }
function clearErrors(form) { form.querySelectorAll('.invalid').forEach(input => input.classList.remove('invalid')); form.querySelectorAll('.field-error').forEach(error => { error.textContent = ''; }); }

function normalizeStaticText() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  textNodes.forEach(node => { node.nodeValue = normalizeText(node.nodeValue); });
  document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(element => {
    ['placeholder', 'aria-label', 'title'].forEach(attribute => {
      if (element.hasAttribute(attribute)) element.setAttribute(attribute, normalizeText(element.getAttribute(attribute)));
    });
  });
}

function setupLogin() {
  const form = document.querySelector('#login-form'); if (!form) return;
  form.addEventListener('submit', event => { event.preventDefault(); clearErrors(form); const email = form.email.value.trim(); const password = form.password.value; let valid = true; if (!email) { showError(form, 'email', 'Vui lòng nhập email.'); valid = false; } else if (!/^\S+@\S+\.\S+$/.test(email)) { showError(form, 'email', 'Email chưa đúng định dạng.'); valid = false; } if (!password) { showError(form, 'password', 'Vui lòng nhập mật khẩu.'); valid = false; } if (!valid) return; const user = login(email, password); const message = document.querySelector('#login-message'); if (!user) { message.textContent = 'Email hoặc mật khẩu chưa chính xác.'; message.className = 'form-message error'; return; } message.textContent = 'Đăng nhập thành công. Đang chuyển hướng…'; message.className = 'form-message success'; window.setTimeout(() => { window.location.href = dashboardForRole(user.role); }, 350); });
}

function setupRegister() {
  const form = document.querySelector('#register-form'); if (!form) return;
  form.addEventListener('submit', event => { event.preventDefault(); clearErrors(form); const name = form.name.value.trim(); const email = form.email.value.trim(); const password = form.password.value; const confirmPassword = form.confirmPassword.value; let valid = true; if (name.length < 2) { showError(form, 'name', 'Vui lòng nhập họ tên.'); valid = false; } if (!/^\S+@\S+\.\S+$/.test(email)) { showError(form, 'email', 'Email chưa đúng định dạng.'); valid = false; } if (password.length < 6) { showError(form, 'password', 'Mật khẩu cần ít nhất 6 ký tự.'); valid = false; } if (password !== confirmPassword) { showError(form, 'confirmPassword', 'Mật khẩu xác nhận chưa khớp.'); valid = false; } if (!valid) return; const result = registerUser({ name, email, password }); const message = document.querySelector('#register-message'); if (result.error) { message.textContent = result.error; message.className = 'form-message error'; return; } message.textContent = 'Tạo tài khoản thành công. Đang chuyển đến đăng nhập…'; message.className = 'form-message success'; window.setTimeout(() => { window.location.href = 'login.html'; }, 600); });
}

function setupPreview() {
  const range = document.querySelector('#price-range'); if (!range) return;
  const demand = document.querySelector('#demand-value'); const supply = document.querySelector('#supply-value'); const price = document.querySelector('#price-value'); const status = document.querySelector('#balance-value'); const hint = document.querySelector('#preview-hint');
  range.addEventListener('input', () => { const currentPrice = Number(range.value); const quantityDemanded = 100 - 2 * currentPrice; const quantitySupplied = 20 + 2 * currentPrice; price.textContent = currentPrice; demand.textContent = quantityDemanded; supply.textContent = quantitySupplied; if (quantityDemanded > quantitySupplied) { status.textContent = 'Thiếu hụt'; status.className = 'metric-alert'; hint.textContent = 'Lượng cầu cao hơn lượng cung — thị trường đang thiếu hàng.'; } else if (quantitySupplied > quantityDemanded) { status.textContent = 'Dư thừa'; status.className = 'metric-alert'; hint.textContent = 'Lượng cung cao hơn lượng cầu — thị trường đang dư hàng.'; } else { status.textContent = 'Cân bằng'; status.className = 'metric-good'; hint.textContent = 'Ở mức giá này, lượng cầu bằng lượng cung.'; } });
}

protectStudentPage();
protectRolePage();
renderHeader(); renderFooter(); setupLogin(); setupRegister(); setupPreview();
normalizeStaticText();
setupGraph();
setupSimulation();
setupExercise();
renderResults();
setupTeacher();
setupAdmin();
setupStudentDashboard();
setupLearning();
