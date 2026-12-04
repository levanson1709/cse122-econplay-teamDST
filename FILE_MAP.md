# EconPlay file map

## Learning system

- `student-courses.html`: course catalogue page.
- `student-course.html`: chapter accordion and lesson list.
- `student-lesson.html`: lesson layout, chapter navigation, interactive supply/demand activity, quiz and completion control.
- `js/learning.js`: course/chapter/lesson rendering, simulation interaction and lesson progress persistence.
- `data/courses.json`, `data/chapters.json`, `data/lessons.json`: structured learning content. The current chapter sample is also represented in `js/learning.js` for the static browser module runtime.
- `js/storage.js`: NFC normalization and localStorage persistence used for lesson progress (`lessonProgress`).

## Existing interactive modules

- `js/graph.js`: equilibrium calculation and SVG graph rendering.
- `js/simulation.js`: market policy calculations.
- `js/exercise.js`: question interaction, answer feedback and result history.
- `js/dashboard.js`: student dashboard data.
- `js/teacher.js`: teacher content CRUD and grading.
- `js/admin.js`: admin dashboards, user management and settings.
