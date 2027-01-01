import { getCurrentUser } from './auth.js';
import { exerciseFromRecord } from './exercise.js';
import { getAvailableRecords } from './api.js';
import { createId, getData, normalizeText, saveData } from './storage.js';

const escape = value => normalizeText(String(value ?? '')).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const normalizeAnswer = value => normalizeText(String(value ?? '')).trim().toLocaleLowerCase('vi').replace(/\s+/g, ' ');

function teacherClassroom(user) {
  const create = document.querySelector('#class-create-form');
  const assign = document.querySelector('#class-assignment-form');
  const feedback = document.querySelector('#class-feedback');
  const students = getData('users').filter(item => item.role === 'student' && item.status === 'active');
  const owned = () => getData('classes').filter(item => item.teacherId === user.id);
  const questions = () => getAvailableRecords('exercises').map(record => ({
    id: String(record.id), title: record.title || record.question, question: exerciseFromRecord(record)
  })).filter(item => item.question).map(item => ({
    ...item,
    question: { ...item.question, topic: getData('topics').find(topic => String(topic.id) === String(item.question.topicId))?.title || 'Chưa phân loại' }
  }));
  document.querySelector('#class-students').innerHTML = students.length
    ? students.map(student => `<label><input type="checkbox" name="students" value="${student.id}"> ${escape(student.name)}</label>`).join('')
    : '<p>Chưa có tài khoản sinh viên.</p>';
  const render = () => {
    const classes = owned();
    document.querySelector('#teacher-class-list').innerHTML = classes.length
      ? classes.map(item => `<article class="concept-note"><h3>${escape(item.title)}</h3>
        <p>${item.studentIds.length} sinh viên · ${getData('classAssignments').filter(a => a.classId === item.id).length} nhiệm vụ</p>
        <p>${item.studentIds.map(id => escape(students.find(s => s.id === id)?.name || 'Tài khoản không còn hoạt động')).join(', ')}</p></article>`).join('')
      : '<p>Chưa có lớp học.</p>';
    assign.elements.classId.innerHTML = classes.map(item => `<option value="${item.id}">${escape(item.title)}</option>`).join('');
    assign.querySelector('button').disabled = !classes.length || !questions().length;
  };
  document.querySelector('#class-questions').innerHTML = questions().map(item =>
    `<label><input type="checkbox" name="questions" value="${item.id}"> ${escape(item.title)}</label>`
  ).join('') || '<p>Hãy tạo câu hỏi trong công cụ Bài tập trước.</p>';
  create.addEventListener('submit', event => {
    event.preventDefault();
    const title = normalizeText(create.elements.title.value.trim());
    const ids = [...create.querySelectorAll('[name="students"]:checked')].map(input => Number(input.value))
      .filter(id => students.some(student => student.id === id));
    if (!title || !ids.length) { feedback.textContent = 'Nhập tên lớp và chọn ít nhất một sinh viên.'; return; }
    const classes = getData('classes');
    classes.push({ id: createId(classes), title, teacherId: user.id, studentIds: ids });
    saveData('classes', classes);
    create.reset();
    feedback.textContent = 'Đã tạo lớp.';
    render();
  });
  assign.addEventListener('submit', event => {
    event.preventDefault();
    const classId = Number(assign.elements.classId.value);
    const title = normalizeText(assign.elements.title.value.trim());
    const ids = [...assign.querySelectorAll('[name="questions"]:checked')].map(input => String(input.value));
    const selected = questions().filter(item => ids.includes(String(item.id))).map(item => item.question);
    if (!owned().some(item => item.id === classId) || !title || !selected.length) {
      feedback.textContent = 'Chọn lớp, nhập tên và chọn ít nhất một câu hỏi.'; return;
    }
    const assignments = getData('classAssignments');
    assignments.push({ id: createId(assignments), classId, title, questions: selected, createdAt: new Date().toISOString() });
    saveData('classAssignments', assignments);
    assign.reset();
    feedback.textContent = 'Đã giao nhiệm vụ cho lớp.';
    render();
  });
  render();
}

function studentClassroom(user) {
  const list = document.querySelector('#student-class-list');
  const work = document.querySelector('#class-assignment-work');
  const classes = getData('classes').filter(item => item.studentIds.includes(user.id));
  const assignments = getData('classAssignments').filter(item => classes.some(c => c.id === item.classId));
  const submission = id => getData('submissions').find(item => item.assignmentId === id && item.userId === user.id);
  const render = () => {
    list.innerHTML = '<h2>Danh sách nhiệm vụ</h2>' + (assignments.length ? assignments.map(item => {
      const result = submission(item.id);
      return `<article class="concept-note"><h3>${escape(item.title)}</h3>
        <p>${escape(classes.find(c => c.id === item.classId)?.title)} · ${item.questions.length} câu</p>
        ${result ? `<p>Điểm ${result.grade ?? result.accuracy}% · ${escape(result.comment || 'Chưa có nhận xét.')}</p>`
          : `<button type="button" class="button button-primary" data-start-assignment="${item.id}">Làm bài</button>`}</article>`;
    }).join('') : '<p>Chưa có nhiệm vụ được giao.</p>');
  };
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-start-assignment]');
    if (!button) return;
    const item = assignments.find(a => a.id === Number(button.dataset.startAssignment));
    if (!item || submission(item.id)) return;
    work.hidden = false;
    work.innerHTML = `<h2>${escape(item.title)}</h2><form class="classroom-form">
      ${item.questions.map((question, index) => `<fieldset><legend>${index + 1}. ${escape(question.question)}</legend>
        ${question.options.length ? question.options.map((option, i) =>
          `<label><input required type="radio" name="q${index}" value="${i}"> ${escape(option)}</label>`).join('')
          : `<label>Đáp án <input required name="q${index}"></label>`}</fieldset>`).join('')}
      <button class="button button-primary" type="submit">Nộp bài</button></form>`;
    work.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      if (submission(item.id)) return;
      const data = new FormData(event.currentTarget);
      const answers = item.questions.map((question, index) => String(data.get(`q${index}`) ?? ''));
      const correct = item.questions.map((question, index) => Number(question.options.length
        ? Number(answers[index]) === question.answer
        : normalizeAnswer(answers[index]) === normalizeAnswer(question.answerText)));
      const score = correct.reduce((sum, value) => sum + value, 0);
      const topics = new Map();
      item.questions.forEach((question, index) => {
        const topic = question.topic || 'Chưa phân loại';
        const tally = topics.get(topic) || { topic, correct: 0, total: 0 };
        tally.correct += correct[index];
        tally.total += 1;
        topics.set(topic, tally);
      });
      const submissions = getData('submissions');
      const responses = item.questions.map((question, index) => ({
        question: question.question,
        answer: question.options.length ? question.options[Number(answers[index])] : answers[index],
        expected: question.answerText,
        correct: Boolean(correct[index])
      }));
      submissions.push({ id: createId(submissions), userId: user.id, assignmentId: item.id, classId: item.classId,
        title: item.title, answers, responses, score, topicScores: [...topics.values()], total: item.questions.length, accuracy: Math.round(score / item.questions.length * 100),
        submittedAt: new Date().toISOString() });
      saveData('submissions', submissions);
      work.hidden = true;
      render();
    }, { once: true });
    work.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  render();
}

export function setupClassroom() {
  const user = getCurrentUser();
  if (document.querySelector('#class-create-form') && user?.role === 'teacher') teacherClassroom(user);
  if (document.querySelector('#student-class-list') && user?.role === 'student') studentClassroom(user);
}
