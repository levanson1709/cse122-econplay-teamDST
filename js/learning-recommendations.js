import { knowledgeNodes, findKnowledge } from './knowledge-map.js';

export function knowledgeForLesson(id) {
  if (!id) return null;
  const chapter = id.split('-').slice(0, 2).join('-');
  return knowledgeNodes.find(node => node.lessonId.split('-').slice(0, 2).join('-') === chapter) || null;
}

// Only assessed answers contribute to mastery. Completed lessons are tracked separately.
export function learningSummary({ lessons = [], attempts = [], submissions = [], games = [] }) {
  const scores = new Map();
  const add = (node, correct, total) => {
    if (!node || !Number.isFinite(correct) || !Number.isFinite(total) || total <= 0 || correct < 0 || correct > total) return;
    const entry = scores.get(node.id) || { node, correct: 0, total: 0 };
    entry.correct += correct;
    entry.total += total;
    scores.set(node.id, entry);
  };
  for (const attempt of attempts) add(findKnowledge(attempt.topic), Number(Boolean(attempt.correct)), 1);
  for (const submission of submissions) {
    for (const topic of submission.topicScores || []) add(findKnowledge(topic.topic), topic.correct, topic.total);
  }
  for (const lesson of lessons) {
    if (Number.isFinite(lesson.lastScore) && lesson.lastScore >= 0 && lesson.lastScore <= 100) {
      add(knowledgeForLesson(lesson.lessonId), lesson.lastScore / 100, 1);
    }
  }
  const topics = [...scores.values()].map(entry => ({ ...entry, percent: Math.round(entry.correct / entry.total * 100) }))
    .sort((a, b) => a.percent - b.percent);
  const review = topics.filter(topic => topic.percent < 70);
  const completed = new Set(lessons.filter(lesson => lesson.state === 'completed').map(lesson => lesson.lessonId));
  const next = review[0]?.node || knowledgeNodes.find(node => !completed.has(node.lessonId)) || null;
  const history = [
    ...lessons.filter(lesson => lesson.state === 'completed').map(lesson => ({
      title: 'Hoàn thành bài ' + lesson.lessonId, at: lesson.completedAt || lesson.updatedAt
    })),
    ...attempts.map(attempt => ({ title: 'Dự đoán · ' + (attempt.topic || 'Khác'), at: attempt.at })),
    ...submissions.map(submission => ({ title: 'Nộp bài · ' + submission.title, at: submission.submittedAt })),
    ...games.map(game => ({ title: 'Thị trường · Vòng ' + (game.round + 1), at: game.at }))
  ].filter(item => item.at && Number.isFinite(Date.parse(item.at))).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 8);
  return { topics, review, next, completed: completed.size, history };
}
