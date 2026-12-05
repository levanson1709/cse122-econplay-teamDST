import { getData, normalizeText } from './storage.js';
import { getCurrentUser } from './auth.js';

export function setupStudentDashboard() {
  const stats = document.querySelector('#student-stats');
  if (!stats) return;
  const user = getCurrentUser();
  const greeting = document.querySelector('#student-display-name');
  if (greeting && user?.name) greeting.textContent = `${normalizeText(user.name)}.`;
  const records = getData('submissions', []).filter(item => item.userId === user?.id);
  const topics = getData('topics', []);
  const average = records.length ? Math.round(records.reduce((sum, item) => sum + (item.grade ?? item.accuracy), 0) / records.length) : 0;
  stats.innerHTML = [
    ['Chủ đề có sẵn', topics.length],
    ['Bài đã hoàn thành', records.length],
    ['Điểm trung bình', `${average}%`]
  ].map(([label, value]) => `<article><span>${normalizeText(label)}</span><strong>${value}</strong></article>`).join('');
  const recent = document.querySelector('#student-recent');
  if (!records.length) {
    recent.innerHTML = '<p class="empty-state">Bạn chưa có lần luyện tập nào. Hãy bắt đầu với bài cung cầu cơ bản.</p>';
    return;
  }
  recent.innerHTML = `<div class="table-scroll"><table class="data-table"><thead><tr><th>Bài luyện tập</th><th>Ngày</th><th>Điểm</th><th>Độ chính xác</th></tr></thead><tbody>${records.sort((a, b) => b.id - a.id).slice(0, 5).map(record => `<tr><td>${normalizeText(record.title)}</td><td>${new Date(record.submittedAt).toLocaleDateString('vi-VN')}</td><td>${record.score}/${record.total}</td><td>${record.accuracy}%</td></tr>`).join('')}</tbody></table></div>`;
}
