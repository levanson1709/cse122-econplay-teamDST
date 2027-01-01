import { getData, saveData, normalizeText } from './storage.js';
import { getAvailableRecords, getCollectionState, isRemoteFallback, parseOptions } from './api.js';

const QUESTIONS = [
  { topic: 'Cung cầu cơ bản', difficulty: 'Cơ bản', question: 'Cho Qd = 100 − 2P và Qs = 20 + 2P. Giá cân bằng P* bằng bao nhiêu?', options: ['10', '20', '30', '40'], answer: 1, steps: ['Tại cân bằng: Qd = Qs.', '100 − 2P = 20 + 2P.', '80 = 4P, do đó P* = 20.'] },
  { topic: 'Cung cầu cơ bản', difficulty: 'Cơ bản', question: 'Với mức giá P = 15 trong hai hàm trên, thị trường sẽ có trạng thái nào?', options: ['Thiếu hụt 20 đơn vị', 'Dư thừa 20 đơn vị', 'Cân bằng', 'Thiếu hụt 40 đơn vị'], answer: 0, steps: ['Qd = 100 − 2 × 15 = 70.', 'Qs = 20 + 2 × 15 = 50.', 'Qd − Qs = 20, nên thị trường thiếu hụt 20 đơn vị.'] },
  { topic: 'Cung cầu cơ bản', difficulty: 'Trung bình', question: 'Nếu cầu tăng trong khi cung không đổi, điểm cân bằng mới thường có đặc điểm nào?', options: ['Giá giảm, lượng giảm', 'Giá tăng, lượng tăng', 'Giá giảm, lượng tăng', 'Giá không đổi, lượng giảm'], answer: 1, steps: ['Cầu tăng làm đường cầu dịch sang phải.', 'Tại mỗi mức giá, người mua muốn mua nhiều hơn.', 'Giao điểm mới với đường cung có giá và lượng cân bằng cao hơn.'] }
];

let currentIndex = 0;
let score = 0;
let answered = false;
let startedAt = Date.now();
let questions = QUESTIONS;
let bankTitle = 'Luyện tập cung cầu';
let finished = false;
let topicScores = new Map();

const normalizeAnswer = value => normalizeText(String(value ?? '')).trim().toLocaleLowerCase('vi').replace(/\s+/g, ' ');
const escapeText = value => normalizeText(String(value ?? '')).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export function exerciseFromRecord(record) {
  if (!record || !String(record.question || '').trim() || !normalizeAnswer(record.correctAnswer)) return null;
  const options = parseOptions(record.options).map(option => option.trim()).filter(Boolean);
  if (!options.length && record.type === 'true-false') options.push('Đúng', 'Sai');
  const answer = options.findIndex(option => normalizeAnswer(option) === normalizeAnswer(record.correctAnswer));
  if (options.length && (options.length < 2 || answer < 0)) return null;
  if (!options.length && !['calculation', 'graph'].includes(record.type)) return null;
  return { question: record.question, topicId: record.topicId, difficulty: record.difficulty || 'Cơ bản', options, answer,
    answerText: record.correctAnswer, steps: [record.explanation || 'Chưa có lời giải.'] };
}

function renderQuestion() {
  const question = questions[currentIndex];
  document.querySelector('#exercise-progress').textContent = `Câu ${currentIndex + 1} / ${questions.length}`;
  document.querySelector('#exercise-question').textContent = question.question;
  document.querySelector('#exercise-difficulty').textContent = question.difficulty;
  document.querySelector('#exercise-options').innerHTML = question.options.length ? question.options.map((option, index) => `
    <label class="answer-option" for="answer-${index}">
      <input id="answer-${index}" type="radio" name="answer" value="${index}">
      <span class="option-letter">${String.fromCharCode(65 + index)}</span>
      <span>${escapeText(option)}</span>
    </label>`).join('') : '<label>Nhập đáp án <input class="select-field" name="answer-text" required autocomplete="off"></label>';
  document.querySelector('#exercise-feedback').innerHTML = '';
  document.querySelector('#submit-answer').hidden = false;
  document.querySelector('#next-question').hidden = true;
  answered = false;
}

function checkAnswer(event) {
  event.preventDefault();
  if (answered) return;
  const question = questions[currentIndex];
  const selected = question.options.length ? document.querySelector('input[name="answer"]:checked') : document.querySelector('input[name="answer-text"]');
  const feedback = document.querySelector('#exercise-feedback');
  if (!selected || !selected.value.trim()) {
    feedback.innerHTML = '<p class="feedback-error">Hãy chọn một đáp án trước khi kiểm tra.</p>';
    return;
  }
  answered = true;
  const correct = question.options.length ? Number(selected.value) === question.answer : normalizeAnswer(selected.value) === normalizeAnswer(question.answerText);
  if (correct) score += 1;
  const topic = question.topic || 'Chưa phân loại';
  const tally = topicScores.get(topic) || { topic, correct: 0, total: 0 };
  tally.total += 1;
  if (correct) tally.correct += 1;
  topicScores.set(topic, tally);
  document.querySelectorAll('.answer-option').forEach((option, index) => {
    if (index === question.answer) option.classList.add('answer-correct');
    else if (index === Number(selected.value)) option.classList.add('answer-incorrect');
  });
  feedback.innerHTML = `<p class="${correct ? 'feedback-correct' : 'feedback-error'}">${correct ? 'Chính xác!' : 'Chưa chính xác.'}</p><ol>${question.steps.map(step => `<li>${escapeText(step)}</li>`).join('')}</ol>`;
  document.querySelector('#submit-answer').hidden = true;
  document.querySelector('#next-question').hidden = false;
  document.querySelector('#next-question').textContent = currentIndex === questions.length - 1 ? 'Xem kết quả →' : 'Câu tiếp theo →';
}

function finishExercise() {
  if (finished) return;
  finished = true;
  const user = JSON.parse(localStorage.getItem('econplay_currentUser') || 'null');
  const record = { id: Date.now(), userId: user?.id ?? null, title: bankTitle, score, total: questions.length, accuracy: Math.round(score / questions.length * 100), topicScores: [...topicScores.values()], durationSeconds: Math.round((Date.now() - startedAt) / 1000), submittedAt: new Date().toISOString() };
  saveData('submissions', [...getData('submissions', []), record]);
  document.querySelector('#exercise-form').hidden = true;
  document.querySelector('#exercise-summary').hidden = false;
  document.querySelector('#final-score').textContent = `${score}/${questions.length}`;
  document.querySelector('#score-message').textContent = `Độ chính xác ${record.accuracy}%. Kết quả đã được lưu trên thiết bị này.`;
}

export function setupExercise() {
  const form = document.querySelector('#exercise-form');
  const next = document.querySelector('#next-question');
  if (!form || !next) return;
  const bank = document.querySelector('#exercise-bank');
  const note = document.querySelector('#exercise-bank-note');
  const topics = getData('topics', []);
  const remoteState = getCollectionState('exercises');
  const fallback = isRemoteFallback('exercises');
  const teacherQuestions = getAvailableRecords('exercises').map(exerciseFromRecord).filter(Boolean)
    .map(question => ({ ...question, topic: topics.find(topic => String(topic.id) === String(question.topicId))?.title || 'Chưa phân loại' }));
  if (bank) {
    const teacherOption = bank.querySelector('[value="teacher"]');
    if (teacherOption) teacherOption.disabled = !teacherQuestions.length;
    bank.addEventListener('change', () => {
      questions = bank.value === 'teacher' && teacherQuestions.length ? teacherQuestions : QUESTIONS;
      bankTitle = questions === QUESTIONS ? 'Luyện tập cung cầu' : 'Ngân hàng giảng viên';
      currentIndex = 0; score = 0; answered = false; finished = false; topicScores = new Map(); startedAt = Date.now();
      form.hidden = false;
      document.querySelector('#exercise-summary').hidden = true;
      renderQuestion();
    });
  }
  if (note) {
    if (teacherQuestions.length) {
      const sourceNote = fallback
        ? (remoteState.status === 'error' ? 'dự phòng LocalStorage do không kết nối được MockAPI.io' : 'LocalStorage')
        : 'MockAPI.io';
      note.textContent = `${teacherQuestions.length} câu hợp lệ trong ngân hàng giảng viên (${sourceNote}).`;
    } else {
      note.textContent = remoteState.status === 'error'
        ? `${remoteState.message} Bạn vẫn có thể làm bộ câu hỏi Cung cầu cơ bản.`
        : 'Chưa có câu hỏi hợp lệ trong ngân hàng giảng viên.';
    }
  }
  form.addEventListener('submit', checkAnswer);
  next.addEventListener('click', () => {
    if (!answered) return;
    if (currentIndex < questions.length - 1) { currentIndex += 1; renderQuestion(); }
    else finishExercise();
  });
  renderQuestion();
}

export function renderResults() {
  const target = document.querySelector('#result-history-body');
  if (!target) return;
  const user = JSON.parse(localStorage.getItem('econplay_currentUser') || 'null');
  const records = getData('submissions', []).filter(record => !user || record.userId === user.id).sort((first, second) => second.id - first.id);
  document.querySelector('#result-empty').hidden = records.length > 0;
  target.innerHTML = records.map(record => `<tr><td>${escapeText(record.title)}</td><td>${new Date(record.submittedAt).toLocaleDateString('vi-VN')}</td><td>${record.score}/${record.total}</td><td>${Math.round(record.score / record.total * 100)}%</td><td>${record.accuracy}%</td></tr>`).join('');
  const average = records.length ? Math.round(records.reduce((sum, record) => sum + record.accuracy, 0) / records.length) : 0;
  document.querySelector('#result-overview').innerHTML = `<article><span>Số lần luyện tập</span><strong>${records.length}</strong></article><article><span>Điểm trung bình</span><strong>${average}%</strong></article><article><span>Câu đúng gần nhất</span><strong>${records[0] ? `${records[0].score}/${records[0].total}` : '—'}</strong></article>`;
}
