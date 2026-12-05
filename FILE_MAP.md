# EconPlay file map

## Learning system

- `student-courses.html`: course catalogue page.
- `student-course.html`: chapter accordion and lesson list.
- `student-lesson.html`: lesson layout, chapter navigation, interactive supply/demand activity, quiz and completion control.
- `js/learning.js`: loads lesson and curriculum JSON, renders course/chapter/lesson pages, runs quiz interactions and saves lesson progress.
- `data/courses.json`, `data/curriculum.json`, `data/chapters.json`, `data/lessons.json`: course records, 10-chapter outlines per course, and structured chapter 2 microeconomics lesson content.
- `js/learning-calculations.js`: isolated, validated market, equilibrium, CPI, inflation, unemployment and GDP calculations for learning activities.
- `js/storage.js`: NFC normalization and localStorage persistence used for lesson progress (`lessonProgress`).
- `profile.html`, `js/profile.js`: authenticated profile editing, safe avatar display, account dropdown and local profile persistence.
- `js/auth.js`, `register.html`: demo login and student/teacher registration flow; teacher requests are pending until admin approval in `js/admin.js` / `admin-user-management.html`.
- `visitor-preview.html`, `js/main.js`: guest supply/demand chart, price interaction, equilibrium, shortage/surplus markers and reset behavior.
- `IMAGE_SOURCES.md`: photographers, source pages and license reference for integrated Unsplash photos.

The detailed lesson data is maintained in JSON rather than duplicated in the rendering module. Currently, the four fully structured lessons are in microeconomics chapter 2; other chapter entries are course outlines awaiting full lesson authoring.

## Existing interactive modules

- `js/graph.js`: equilibrium calculation and SVG graph rendering.
- `js/simulation.js`: market policy calculations.
- `js/exercise.js`: question interaction, answer feedback and result history.
- `js/dashboard.js`: student dashboard data.
- `js/teacher.js`: teacher content CRUD and grading.
- `js/admin.js`: admin dashboards, user management and settings.
