import { getData, hasData, normalizeText, saveData, updateRecord } from './storage.js';
import { getCurrentUser } from './auth.js';
import { deleteHybridRecord, getAvailableRecords, getCollectionState, isRemoteFallback, parseOptions, saveHybridRecord } from './api.js';

const COLLECTIONS = {
  concept: { key: 'concepts', title: 'khái niệm' },
  simulation: { key: 'simulations', title: 'mô phỏng' },
  exercise: { key: 'exercises', title: 'bài tập' }
};

function seedTeacherContent() {
  if (!hasData('topics')) {
    saveData('topics', [
      { id: 1, title: 'Cung và cầu', category: 'Kinh tế vi mô' },
      { id: 2, title: 'Can thiệp thị trường', category: 'Kinh tế vi mô' },
      { id: 3, title: 'Kinh tế vĩ mô cơ bản', category: 'Kinh tế vĩ mô' }
    ]);
  }
  if (!hasData('concepts')) {
    saveData('concepts', [{ id: 1, title: 'Cân bằng thị trường', description: 'Mức giá tại đó lượng cầu bằng lượng cung.', formula: 'Qd = Qs', example: 'Qd = 100 − 2P; Qs = 20 + 2P; P* = 20.', topicId: 1 }]);
  }
  if (!hasData('simulations')) {
    saveData('simulations', [{ id: 1, title: 'Tác động của thuế', description: 'Khảo sát phần thuế người mua và người bán gánh chịu.', type: 'tax', demand: 'Qd = 100 − 2P', supply: 'Qs = 20 + 2P', explanation: 'Thuế tạo khoảng chênh giữa giá mua và giá bán.' }]);
  }
  if (!hasData('exercises')) {
    saveData('exercises', [{ id: 1, title: 'Tìm giá cân bằng', question: 'Cho Qd = 100 − 2P và Qs = 20 + 2P. Tìm P*.', type: 'calculation', options: ['10', '20', '30', '40'], correctAnswer: '20', explanation: 'Đặt Qd = Qs, suy ra 100 − 2P = 20 + 2P và P* = 20.', difficulty: 'Cơ bản', topicId: 1 }]);
  }
}

function safeText(value) {
  return normalizeText(String(value ?? '')).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function fieldValue(form, name) { return normalizeText(form.elements[name]?.value.trim() ?? ''); }

function showFormError(form, message) {
  const target = form.querySelector('[data-form-message]');
  target.className = 'form-message error';
  target.textContent = normalizeText(message);
}

function showFormSuccess(form, message) {
  const target = form.querySelector('[data-form-message]');
  target.className = 'form-message success';
  target.textContent = normalizeText(message);
}

function showFallbackHint(collection, form) {
  if (!form || !isRemoteFallback(collection)) return;
  const state = getCollectionState(collection);
  if (state.status !== 'error') return;
  const target = form.querySelector('[data-form-message]');
  if (target && !target.textContent.trim()) {
    target.className = 'form-message';
    target.textContent = `${state.message} Đang dùng dữ liệu dự phòng LocalStorage.`;
  }
}

function renderConcepts() {
  const body = document.querySelector('#concept-table-body');
  if (!body) return;
  const topics = getData('topics', []);
  const query = normalizeText(document.querySelector('#concept-search').value.trim()).toLocaleLowerCase('vi');
  const topicFilter = document.querySelector('#concept-topic-filter').value;
  const concepts = getAvailableRecords('concepts').filter(item => {
    const matchesQuery = `${item.title} ${item.description} ${item.formula}`.toLocaleLowerCase('vi').includes(query);
    return matchesQuery && (!topicFilter || String(item.topicId) === topicFilter);
  });
  body.innerHTML = concepts.map(item => `<tr><td>${safeText(item.title)}</td><td>${safeText(topics.find(topic => String(topic.id) === String(item.topicId))?.title || 'Chưa phân loại')}</td><td>${safeText(item.formula)}</td><td><button class="table-action" data-edit="${item.id}">Sửa</button><button class="table-action danger" data-delete="${item.id}">Xóa</button></td></tr>`).join('');
  const empty = document.querySelector('#concept-empty');
  empty.hidden = concepts.length > 0;
  if (!concepts.length) empty.textContent = 'Chưa có khái niệm phù hợp.';
  showFallbackHint('concepts', document.querySelector('#concept-form'));
}

function populateTopicSelects() {
  const topics = getData('topics', []);
  document.querySelectorAll('[data-topic-select]').forEach(select => {
    select.innerHTML = topics.map(topic => `<option value="${topic.id}">${safeText(topic.title)}</option>`).join('');
  });
  const filter = document.querySelector('#concept-topic-filter');
  if (filter) filter.innerHTML = '<option value="">Tất cả chủ đề</option>' + topics.map(topic => `<option value="${topic.id}">${safeText(topic.title)}</option>`).join('');
}

function setupConceptManagement() {
  const form = document.querySelector('#concept-form');
  if (!form) return;
  let editingId = null;
  populateTopicSelects();
  const resetForm = () => { form.reset(); editingId = null; form.elements.id.value = ''; document.querySelector('#concept-form-title').textContent = 'Tạo khái niệm'; document.querySelector('#concept-cancel-edit').hidden = true; };
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const title = fieldValue(form, 'title');
    const description = fieldValue(form, 'description');
    const formula = fieldValue(form, 'formula');
    if (!title || !description || !formula) return showFormError(form, 'Vui lòng nhập tiêu đề, mô tả và công thức.');
    if (!Number(fieldValue(form, 'topicId'))) return showFormError(form, 'Vui lòng chọn chủ đề.');
    const record = { ...(editingId == null ? {} : { id: editingId }), title, description, formula, example: fieldValue(form, 'example'), topicId: Number(fieldValue(form, 'topicId')) };
    try {
      const { source } = await saveHybridRecord('concepts', record, editingId != null);
      resetForm(); renderConcepts();
      showFormSuccess(form, source === 'remote' ? 'Đã lưu khái niệm lên MockAPI.io.' : 'Đã lưu khái niệm vào LocalStorage.');
    } catch (error) { return showFormError(form, error.message); }
  });
  document.querySelector('#concept-table-body').addEventListener('click', async event => {
    const id = event.target.dataset.edit || event.target.dataset.delete;
    if (!id) return;
    const record = getAvailableRecords('concepts').find(item => String(item.id) === String(id));
    if (event.target.dataset.delete) {
      if (window.confirm(`Xóa khái niệm “${record?.title}”?`)) {
        try {
          const { source } = await deleteHybridRecord('concepts', id);
          renderConcepts();
          showFormSuccess(form, source === 'remote' ? 'Đã xóa khái niệm trên MockAPI.io.' : 'Đã xóa khái niệm khỏi LocalStorage.');
        } catch (error) { showFormError(form, error.message); }
      }
      return;
    }
    if (!record) return;
    editingId = id;
    for (const key of ['title', 'description', 'formula', 'example', 'topicId']) form.elements[key].value = record[key] ?? '';
    document.querySelector('#concept-form-title').textContent = 'Chỉnh sửa khái niệm';
    document.querySelector('#concept-cancel-edit').hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  document.querySelector('#concept-search').addEventListener('input', renderConcepts);
  document.querySelector('#concept-topic-filter').addEventListener('change', renderConcepts);
  document.querySelector('#concept-cancel-edit').addEventListener('click', resetForm);
  renderConcepts();
}

function renderBuilderList(type) {
  const config = COLLECTIONS[type];
  const target = document.querySelector(`#${type}-list`);
  if (!target) return;
  const records = getAvailableRecords(config.key);
  target.innerHTML = records.map(item => `<article class="builder-item"><div><h3>${safeText(item.title || item.question)}</h3><p>${safeText(item.description || item.question || item.explanation)}</p><small>${safeText(item.type || item.difficulty || '')}</small></div><div><button class="table-action" data-edit="${item.id}">Sửa</button><button class="table-action danger" data-delete="${item.id}">Xóa</button></div></article>`).join('');
  const empty = document.querySelector(`#${type}-empty`);
  empty.hidden = records.length > 0;
  if (!records.length) empty.textContent = type === 'exercise' ? 'Chưa có bài tập nào.' : 'Chưa có mô phỏng nào.';
  if (type === 'exercise') showFallbackHint(config.key, document.querySelector('#exercise-form'));
}

function setupBuilder(type) {
  const config = COLLECTIONS[type];
  const form = document.querySelector(`#${type}-form`);
  const list = document.querySelector(`#${type}-list`);
  if (!form || !list) return;
  let editingId = null;
  populateTopicSelects();
  const resetForm = () => { form.reset(); editingId = null; form.elements.id.value = ''; document.querySelector(`#${type}-cancel-edit`).hidden = true; document.querySelector(`#${type}-submit`).textContent = `Lưu ${config.title}`; };
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const record = editingId == null ? {} : { id: editingId };
    Array.from(form.elements).filter(element => element.name && element.name !== 'id').forEach(element => {
      record[element.name] = element.type === 'number' || element.dataset.numeric ? Number(element.value) : normalizeText(element.value.trim());
    });
    const required = type === 'exercise' ? ['title', 'question', 'correctAnswer', 'explanation'] : ['title', 'description', 'explanation'];
    if (required.some(key => !record[key])) return showFormError(form, 'Vui lòng hoàn thành các trường bắt buộc.');
    if (type === 'exercise') {
      record.options = (record.optionsText || '').split('\n').map(normalizeText).map(option => option.trim()).filter(Boolean);
      if (record.type === 'true-false' && !record.options.length) record.options = ['Đúng', 'Sai'];
      if (!Number(record.topicId)) return showFormError(form, 'Vui lòng chọn chủ đề.');
      const normalizeOption = value => normalizeText(String(value)).trim().toLocaleLowerCase('vi');
      if (record.options.length && (new Set(record.options.map(normalizeOption)).size !== record.options.length ||
        !record.options.some(option => normalizeOption(option) === normalizeOption(record.correctAnswer)))) {
        return showFormError(form, 'Các lựa chọn phải khác nhau và chứa đáp án đúng.');
      }
      if (record.type === 'multiple-choice' && record.options.length < 2) return showFormError(form, 'Trắc nghiệm cần ít nhất hai lựa chọn.');
      record.topicId = Number(record.topicId);
    }
    delete record.optionsText;
    try {
      const { source } = await saveHybridRecord(config.key, record, editingId != null);
      resetForm(); renderBuilderList(type);
      showFormSuccess(form, source === 'remote' ? `Đã lưu ${config.title} lên MockAPI.io.` : `Đã lưu ${config.title}.`);
    } catch (error) { return showFormError(form, error.message); }
  });
  list.addEventListener('click', async event => {
    const id = event.target.dataset.edit || event.target.dataset.delete;
    if (!id) return;
    const items = getAvailableRecords(config.key);
    const record = items.find(item => String(item.id) === String(id));
    if (event.target.dataset.delete) {
      if (window.confirm(`Xóa ${config.title} “${record?.title || record?.question}”?`)) {
        try {
          const { source } = await deleteHybridRecord(config.key, id);
          renderBuilderList(type);
          showFormSuccess(form, source === 'remote' ? `Đã xóa ${config.title} trên MockAPI.io.` : `Đã xóa ${config.title}.`);
        } catch (error) { showFormError(form, error.message); }
      }
      return;
    }
    if (!record) return;
    editingId = id;
    Object.entries(record).forEach(([key, value]) => {
      const element = form.elements[key === 'options' ? 'optionsText' : key];
      if (element) element.value = key === 'options' ? parseOptions(value).join('\n') : value;
    });
    document.querySelector(`#${type}-cancel-edit`).hidden = false;
    document.querySelector(`#${type}-submit`).textContent = `Cập nhật ${config.title}`;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  document.querySelector(`#${type}-cancel-edit`).addEventListener('click', resetForm);
  renderBuilderList(type);
}

function renderGrading() {
  const tbody = document.querySelector('#grading-table-body');
  if (!tbody) return;
  const users = getData('users', []);
  const teacher = getCurrentUser();
  const ownedClasses = getData('classes', []).filter(item => item.teacherId === teacher?.id).map(item => item.id);
  const submissions = getData('submissions', []).filter(item => item.classId == null || ownedClasses.includes(item.classId)).sort((a, b) => b.id - a.id);
  tbody.innerHTML = submissions.map(record => `<tr>
    <td>${safeText(users.find(user => user.id === record.userId)?.name || 'Khách học')}</td>
    <td>${safeText(record.title)}${record.responses?.length ? `<details><summary>Xem câu trả lời</summary>
      <ol>${record.responses.map(response => `<li>${safeText(response.question)}<br>
        Trả lời ${safeText(response.answer)} · Đáp án ${safeText(response.expected)}</li>`).join('')}</ol></details>` : ''}</td>
    <td>${record.score}/${record.total}</td>
    <td><input class="grade-input" type="number" min="0" max="100" value="${record.grade ?? record.accuracy}" aria-label="Điểm số"></td>
    <td><input class="grade-comment" type="text" value="${safeText(record.comment || '')}" placeholder="Nhận xét" aria-label="Nhận xét"></td>
    <td><button class="table-action" data-save-grade="${record.id}">Lưu</button></td>
  </tr>`).join('');
  document.querySelector('#grading-empty').hidden = submissions.length > 0;
  document.querySelector('#grading-table-body').onclick = event => {
    const id = Number(event.target.dataset.saveGrade);
    if (!id) return;
    const row = event.target.closest('tr');
    const grade = Math.max(0, Math.min(100, Number(row.querySelector('.grade-input').value) || 0));
    const comment = normalizeText(row.querySelector('.grade-comment').value.trim());
    const record = getData('submissions', []).find(item => String(item.id) === String(id));
    if (!record) return;
    updateRecord('submissions', { ...record, grade, comment, status: 'graded' });
    event.target.textContent = 'Đã lưu';
  };
}

function setupTeacherDashboard() {
  if (document.body.dataset.page !== 'teacher-dashboard') return;
  seedTeacherContent();
  const students = getData('users', []).filter(user => user.role === 'student' && user.status !== 'inactive').length;
  const concepts = getAvailableRecords('concepts').length;
  const exercises = getAvailableRecords('exercises').length;
  const submissions = getData('submissions', []);
  const average = submissions.length ? Math.round(submissions.reduce((sum, item) => sum + (item.grade ?? item.accuracy ?? 0), 0) / submissions.length) : 0;
  document.querySelector('#teacher-stats').innerHTML = `<article><span>Sinh viên</span><strong>${students}</strong></article><article><span>Khái niệm</span><strong>${concepts}</strong></article><article><span>Bài tập</span><strong>${exercises}</strong></article><article><span>Điểm trung bình</span><strong>${average}%</strong></article>`;
  document.querySelector('#teacher-activity').textContent = submissions.length ? `${submissions.length} lượt làm bài đã được ghi nhận.` : 'Chưa có lượt làm bài nào. Hãy chia sẻ bộ bài tập với sinh viên.';
}

export function setupTeacher() {
  seedTeacherContent();
  setupConceptManagement();
  setupBuilder('simulation');
  setupBuilder('exercise');
  renderGrading();
  setupTeacherDashboard();
  const previewButton = document.querySelector('#simulation-preview');
  previewButton?.addEventListener('click', () => {
    const form = document.querySelector('#simulation-form');
    const title = fieldValue(form, 'title') || 'Bản xem trước mô phỏng';
    const description = fieldValue(form, 'description') || 'Nhập mô tả để hoàn thiện kịch bản.';
    const demand = fieldValue(form, 'demand');
    const supply = fieldValue(form, 'supply');
    window.alert(normalizeText(`${title}\n\n${description}\n\nHàm cầu: ${demand}\nHàm cung: ${supply}`));
  });
}
