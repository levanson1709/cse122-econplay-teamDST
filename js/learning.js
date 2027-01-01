import { getData, normalizeData, normalizeText, saveData } from './storage.js';
import { setupLessonJourney, macroSimulationMarkup, microSimulationMarkup, extendedSimulationMarkup } from './lesson-journey.js';
import { extendedModels } from './extended-models.js';

const courses = [
  { id: 'microeconomics', title: 'Kinh tế vi mô', category: 'MICROECONOMICS', description: 'Tìm hiểu cách người tiêu dùng, doanh nghiệp và thị trường lựa chọn khi nguồn lực có giới hạn.', image: 'https://images.unsplash.com/photo-1724908097678-1cb50ee5e352?auto=format&fit=crop&w=900&q=76', imageAlt: 'Nông sản tại một khu chợ', chapterCount: 10, availableChapters: [2], objectives: ['Giải thích hành vi thị trường','Phân tích cung cầu và chính sách giá','Vận dụng mô hình vào tình huống thực tế'] },
  { id: 'macroeconomics', title: 'Kinh tế vĩ mô', category: 'MACROECONOMICS', description: 'Khám phá sản lượng, giá cả, việc làm và chính sách tác động đến toàn bộ nền kinh tế.', image: 'https://images.unsplash.com/photo-1770710195407-b31627609c0b?auto=format&fit=crop&w=900&q=76', imageAlt: 'Cảng container trong hoạt động thương mại quốc tế', chapterCount: 10, availableChapters: [], objectives: ['Đọc hiểu chỉ tiêu kinh tế vĩ mô','Phân tích chính sách','Kết nối tăng trưởng với đời sống'] }
];
let lessons = [];
let curriculum = [];

function expandLesson(item) {
  return {
    ...item,
    description: item.objectives.join(' · '),
    learningObjectives: item.objectives,
    estimatedMinutes: 12,
    difficulty: 'Cơ bản',
    sections: item.sections.map(([heading, explanation]) => ({ heading, explanation })),
    formulas: item.formula ? [{ name: 'Công thức', expression: item.formula }] : [],
    examples: [{ title: 'Ví dụ', context: item.example[0], calculation: item.example[1] }],
    simulation: { type: item.type },
    prediction: { question: item.prediction[0], options: item.prediction[1], answer: item.prediction[2], reasons: item.prediction[3] },
    knowledgeCheck: { question: item.quiz[0], options: item.quiz[1], answerIndex: item.quiz[2], explanation: item.quiz[3] },
    exercises: [{ question: item.exercise[0], answer: item.exercise[1], steps: item.exercise[2] }],
    summary: item.sections.map(([heading]) => heading)
  };
}

function orderLessons() {
  const chapterOrder = lesson => curriculum.find(course => course.courseId === lesson.courseId)?.chapters.findIndex(chapter => chapter.id === lesson.chapterId) ?? -1;
  for (const course of curriculum) {
    const ordered = lessons.filter(lesson => lesson.courseId === course.courseId).sort((a, b) => chapterOrder(a) - chapterOrder(b));
    ordered.forEach((lesson, index) => {
      lesson.previousLessonId = ordered[index - 1]?.id || null;
      lesson.nextLessonId = ordered[index + 1]?.id || null;
    });
  }
  lessons.sort((a, b) => a.courseId.localeCompare(b.courseId) || chapterOrder(a) - chapterOrder(b));
}

async function loadCurriculum(){
  try {
    const [curriculumResponse, lessonsResponse, extendedResponse] = await Promise.all([
      fetch('./data/curriculum.json'),
      fetch('./data/lessons.json'),
      fetch('./data/extended-lessons.json')
    ]);
    if (!curriculumResponse.ok || !lessonsResponse.ok || !extendedResponse.ok) throw new Error('learning data unavailable');
    const [curriculumData, lessonData, extendedData] = await Promise.all([curriculumResponse.json(), lessonsResponse.json(), extendedResponse.json()]);
    curriculum = curriculumData;
    lessons = [...lessonData, ...extendedData.map(expandLesson)];
    curriculum = normalizeData(curriculum);
    lessons = normalizeData(lessons).map(lesson => {
      const firstExample = lesson.examples?.[0];
      const firstExercise = lesson.exercises?.[0];
      const check = lesson.knowledgeCheck || {};
      return {
        id: lesson.id,
        courseId: lesson.courseId,
        chapterId: lesson.chapterId,
        title: lesson.title,
        minutes: lesson.estimatedMinutes,
        intro: lesson.description,
        concept: (lesson.sections || []).map(section => `${section.heading}: ${section.explanation}${section.keyPoints?.length ? `\n${section.keyPoints.map(point => `• ${point}`).join('\n')}` : ''}`).join('\n\n'),
        learningObjectives: lesson.learningObjectives || [],
        prerequisites: lesson.prerequisites,
        difficulty: lesson.difficulty,
        formula: (lesson.formulas || []).map(item => `${item.name}: ${item.expression}`).join(' · ') || 'Không áp dụng công thức riêng',
        variables: (lesson.formulas || []).flatMap(item => item.variables || []).map(item => `${item.symbol}: ${item.meaning}`).join('; '),
        example: firstExample ? `${firstExample.title}: ${firstExample.context} ${firstExample.calculation} ${firstExample.interpretation}` : 'Bài học chưa có ví dụ.',
        simulation: lesson.simulation?.type,
        prediction: lesson.prediction || null,
        quiz: check.question,
        options: check.options || [],
        correct: check.answerIndex,
        solution: check.explanation || '',
        exercise: firstExercise?.question || 'Chưa có bài tập.',
        exerciseAnswer: firstExercise?.answer || '',
        exerciseSteps: firstExercise?.steps || [],
        summary: lesson.summary || [],
        previousLessonId: lesson.previousLessonId,
        nextLessonId: lesson.nextLessonId
      };
    });
    orderLessons();
  } catch (error) {
    curriculum = [];
    lessons = [];
    console.error('Không tải được giáo trình EconPlay.', error);
  }
}

function currentUserId(){try{return JSON.parse(localStorage.getItem('econplay_currentUser'))?.id ?? null;}catch{return null;}}
function progress(){return getData('lessonProgress',[]).filter(item=>item.userId===currentUserId());}
function saveLessonProgress(lessonId, state, extra={}){const list=getData('lessonProgress',[]);const entry={userId:currentUserId(),lessonId,state,updatedAt:new Date().toISOString(),...extra};const index=list.findIndex(item=>item.userId===entry.userId&&item.lessonId===lessonId);if(index<0)list.push(entry);else list[index]={...list[index],...entry};saveData('lessonProgress',list);}
function escape(value){return normalizeText(String(value??'')).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}

export function renderCourses(){const target=document.querySelector('#course-list');if(!target)return;const all=progress();target.innerHTML=courses.map(course=>{const courseChapters=curriculum.find(item=>item.courseId===course.id)?.chapters||[];const courseLessons=lessons.filter(item=>item.courseId===course.id);const done=courseLessons.filter(lesson=>all.some(item=>item.lessonId===lesson.id&&item.state==='completed')).length;const percent=courseLessons.length?Math.round(done/courseLessons.length*100):0;return `<article class="course-card"><img class="course-card-image" src="${course.image}" alt="${escape(course.imageAlt)}" width="900" height="560" loading="lazy"><p class="eyebrow">${escape(course.category)}</p><h2>${escape(course.title)}</h2><p>${escape(course.description)}</p><div class="course-meta"><span>${courseChapters.length||course.chapterCount} chương</span><span>${courseLessons.length?courseLessons.length+' bài học có nội dung':'Lộ trình giáo trình'}</span></div>${courseLessons.length?`<div class="course-progress"><span>Tiến độ bài học</span><strong>${percent}%</strong><div class="bar-track"><i style="width:${percent}%"></i></div></div>`:''}<a class="button button-primary" href="student-course.html?id=${course.id}">Xem giáo trình →</a></article>`;}).join('');}

export function renderCourseDetail(){const target=document.querySelector('#course-detail');if(!target)return;const id=new URLSearchParams(location.search).get('id')||'microeconomics';const course=courses.find(item=>item.id===id);if(!course){target.innerHTML='<p class="empty-state">Không tìm thấy khóa học.</p>';return;}const chapters=curriculum.find(item=>item.courseId===id)?.chapters||[];const list=progress();const courseLessons=lessons.filter(item=>item.courseId===id);const completed=courseLessons.filter(lesson=>list.some(item=>item.lessonId===lesson.id&&item.state==='completed')).length;const recent=courseLessons.filter(lesson=>list.some(item=>item.lessonId===lesson.id&&item.state==='in-progress')).at(-1);target.innerHTML=`<p class="eyebrow">${escape(course.category)}</p><h1 class="workspace-title">${escape(course.title)}</h1><p class="workspace-intro">${escape(course.description)}</p><section class="workspace-panel"><h2>Mục tiêu khóa học</h2><ul>${course.objectives.map(item=>`<li>${escape(item)}</li>`).join('')}</ul><div class="progress-track"><span style="width:${courseLessons.length?Math.round(completed/courseLessons.length*100):0}%"></span></div><p>${completed}/${courseLessons.length} bài có nội dung hoàn thành</p>${recent?`<p><a class="text-link" href="student-lesson.html?id=${recent.id}">Tiếp tục: ${escape(recent.title)} →</a></p>`:''}</section><section class="section-heading curriculum-heading"><p class="eyebrow">Giáo trình</p><h2>Chương trình học</h2></section>${chapters.map(item=>{const chapterLessons=lessons.filter(lesson=>lesson.courseId===id&&lesson.chapterId===item.id);const sample=chapterLessons.length>0;return `<details class="chapter-accordion" ${sample?'open':''}><summary><span>Chương ${item.number}</span><strong>${escape(item.title)}</strong><small>${chapterLessons.length?chapterLessons.length+' bài học':'Nội dung đang được phát triển'}</small></summary><p>${escape(item.description)}</p>${sample?`<ol class="lesson-list">${chapterLessons.map((lesson,i)=>{const state=list.find(progressItem=>progressItem.lessonId===lesson.id)?.state||'not-started';return `<li><a href="student-lesson.html?id=${lesson.id}"><span class="lesson-number">${item.number}.${i+1}</span><span><strong>${escape(lesson.title)}</strong><small>${lesson.minutes} phút · ${state==='completed'?'Hoàn thành':state==='in-progress'?'Đang học':'Chưa bắt đầu'}</small></span><b>→</b></a></li>`;}).join('')}</ol>`:'<p class="chapter-coming">Bài học chi tiết chưa được thêm vào chương này.</p>'}</details>`;}).join('')}`;}

function simulationMarkup(type){if (extendedModels[type]) return extendedSimulationMarkup(type);if (['policy','elasticity','consumer','production','adas'].includes(type)) return microSimulationMarkup(type);if (['gdp','inflation','unemployment'].includes(type)) return macroSimulationMarkup(type);const demand=type==='demand-curve',supply=type==='supply-curve';const prompt=demand?'Quan sát đường cầu: khi giá thay đổi, lượng cầu di chuyển dọc theo đường.':supply?'Quan sát đường cung: khi giá thay đổi, lượng cung di chuyển dọc theo đường.':'Thay đổi giá để quan sát thiếu hụt, dư thừa và cân bằng; sau đó thử dịch chuyển một đường.';return `<section class="lesson-simulation" id="lesson-simulation"><p class="eyebrow">Mô phỏng cung cầu</p><h2>${demand?'Quy luật cầu':supply?'Quy luật cung':'Thử nghiệm thị trường'}</h2><p>${prompt}</p><svg class="market-chart" viewBox="0 0 420 220" role="img" aria-labelledby="market-chart-title market-chart-desc"><title id="market-chart-title">Đồ thị cung và cầu</title><desc id="market-chart-desc">Đường cầu dốc xuống và đường cung dốc lên; điểm giao thể hiện cân bằng mô hình.</desc><path d="M48 18V184H400" fill="none" stroke="currentColor" stroke-width="2"/><path id="market-demand-line" d="M55 30L385 170" fill="none" stroke="#2563eb" stroke-width="3"/><path id="market-supply-line" d="M55 165L385 35" fill="none" stroke="#ea580c" stroke-width="3"/><circle id="market-equilibrium-point" cx="220" cy="100" r="6" fill="#15803d"/><text x="12" y="28">P</text><text x="398" y="205">Q</text></svg><p class="market-legend"><span>● Cầu</span><span>● Cung</span><span>● Cân bằng</span></p><label for="lesson-price">Giá P: <strong id="lesson-price-output">20</strong></label><input id="lesson-price" type="range" min="0" max="40" value="20"><label for="lesson-demand-shift">Dịch chuyển cầu: <strong id="lesson-demand-output">0</strong></label><input id="lesson-demand-shift" type="range" min="-20" max="20" value="0"><label for="lesson-supply-shift">Dịch chuyển cung: <strong id="lesson-supply-output">0</strong></label><input id="lesson-supply-shift" type="range" min="-20" max="20" value="0"><div class="lesson-sim-results"><span>Qd <strong id="lesson-qd">60</strong></span><span>Qs <strong id="lesson-qs">60</strong></span><span id="lesson-market-state">Cân bằng</span></div><p id="lesson-sim-explanation" aria-live="polite"></p><button class="button button-ghost" id="lesson-sim-reset" type="button">Đặt lại</button><p class="simulation-assumption">Giả định: Qd = 100 + dịch chuyển cầu − 2P; Qs = 20 + dịch chuyển cung + 2P. Đây là mô hình tuyến tính tĩnh; không phản ánh toàn bộ thị trường thực.</p><p class="observation-question">Câu hỏi quan sát: Cú sốc cầu hoặc cung làm giá và lượng cân bằng đổi theo hướng nào?</p></section>`;}

function renderLesson(){const content=document.querySelector('#lesson-content');if(!content)return;const id=new URLSearchParams(location.search).get('id')||lessons[0]?.id;const lesson=lessons.find(item=>item.id===id);if(!lesson){content.innerHTML='<p class="empty-state">Không tìm thấy bài học.</p>';return;}const courseLessons=lessons.filter(item=>item.courseId===lesson.courseId);const index=courseLessons.indexOf(lesson);const previous=progress().find(item=>item.lessonId===id);if(previous?.state!=='completed')saveLessonProgress(id,'in-progress',{startedAt:previous?.startedAt||new Date().toISOString()});document.title=`${lesson.title} | EconPlay`;const objectives=lesson.learningObjectives||[];document.querySelector('#lesson-sidebar-content').innerHTML=`<p class="eyebrow">${escape(lesson.chapterId)}</p><h2>${escape(lesson.chapterId==='micro-ch02'?'Cung, cầu và thị trường':'Giáo trình')}</h2><ol>${courseLessons.map((item,i)=>`<li class="${item.id===id?'current':''}"><a href="student-lesson.html?id=${item.id}">${i+1}. ${escape(item.title)}</a></li>`).join('')}</ol>`;content.innerHTML=`<p class="eyebrow">Bài ${index+1} / ${courseLessons.length} · ${lesson.minutes} phút · ${escape(lesson.difficulty||'Cơ bản')}</p><h1 class="workspace-title">${escape(lesson.title)}</h1><p class="workspace-intro">${escape(lesson.intro)}</p><section id="objectives"><h2>Mục tiêu học tập</h2><ul>${objectives.map(item=>`<li>${escape(item)}</li>`).join('')}</ul><p class="prerequisite"><strong>Tiên quyết:</strong> ${escape(lesson.prerequisites||'Không bắt buộc.')}</p></section><section id="concept"><h2>Bản chất và khái niệm</h2><p>${escape(lesson.concept)}</p></section><section id="formula"><h2>Công thức</h2><div class="lesson-formula">${escape(lesson.formula)}</div><p>${escape(lesson.variables)}</p></section><section id="example"><h2>Ví dụ gần gũi</h2><p>${escape(lesson.example)}</p></section>${simulationMarkup(lesson.simulation)}<section id="check"><h2>Câu hỏi kiểm tra</h2><p>${escape(lesson.quiz)}</p><div class="lesson-quiz">${lesson.options.map((option,i)=>`<label><input type="radio" name="lesson-answer" value="${i}"> ${escape(option)}</label>`).join('')}</div><button class="button button-primary" id="check-lesson-answer">Kiểm tra</button><p id="lesson-quiz-feedback" aria-live="polite"></p></section><section id="exercise"><h2>Bài tập vận dụng</h2><p>${escape(lesson.exercise)}</p><details><summary>Xem lời giải</summary><p>${escape(lesson.exerciseAnswer)}</p><ol>${lesson.exerciseSteps.map(step=>`<li>${escape(step)}</li>`).join('')}</ol></details></section><section id="summary"><h2>Tóm tắt</h2><ul>${lesson.summary.map(item=>`<li>${escape(item)}</li>`).join('')}</ul></section><div class="lesson-navigation">${lesson.previousLessonId?`<a class="button button-ghost" href="student-lesson.html?id=${lesson.previousLessonId}">← Bài trước</a>`:'<span></span>'}<button class="button button-primary" id="complete-lesson">${previous?.state==='completed'?'Đã hoàn thành ✓':'Đánh dấu hoàn thành'}</button>${lesson.nextLessonId?`<a class="button button-ghost" href="student-lesson.html?id=${lesson.nextLessonId}">Bài tiếp →</a>`:`<a class="button button-ghost" href="student-course.html?id=${lesson.courseId}">Về khóa học</a>`}</div>`;document.querySelector('#lesson-toc-links').innerHTML=[['objectives','Mục tiêu'],['concept','Khái niệm'],['formula','Công thức'],['example','Ví dụ'],['lesson-simulation','Mô phỏng'],['check','Kiểm tra'],['exercise','Bài tập'],['summary','Tóm tắt']].map(([anchor,label])=>`<a href="#${anchor}">${label}</a>`).join('');setupLessonInteractions(lesson);trackLessonTime(lesson);}

function setupLessonInteractions(lesson) {
  setupLessonJourney(lesson, {
    getProgress: () => progress().find(item => item.lessonId === lesson.id),
    saveProgress: (state, extra) => {
      const { userId, lessonId, updatedAt, state: previousState, ...fields } = extra;
      saveLessonProgress(lesson.id, state, fields);
    }
  });
}
function trackLessonTime(lesson){const sessionStarted=Date.now();let recorded=false;document.querySelector('#complete-lesson').addEventListener('click',()=>{if(recorded)return;recorded=true;const entry=progress().find(item=>item.lessonId===lesson.id);const elapsed=Math.max(0,Math.floor((Date.now()-sessionStarted)/1000));const now=new Date().toISOString();saveLessonProgress(lesson.id,'completed',{completedAt:entry?.completedAt||now,lastStudiedAt:now,timeSpentSeconds:(entry?.timeSpentSeconds||0)+elapsed});});}

export async function setupLearning(){if(!document.querySelector('#course-list,#course-detail,#lesson-content'))return;await loadCurriculum();renderCourses();renderCourseDetail();renderLesson();}
