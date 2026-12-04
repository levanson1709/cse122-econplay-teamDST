# Routes and roles

| Route | Role |
|---|---|
| `student-courses.html` | Student |
| `student-course.html?id=microeconomics` | Student |
| `student-lesson.html?id=micro-2-1` | Student |
| `teacher-dashboard.html` and teacher tools | Teacher |
| `admin-dashboard.html` and admin tools | Admin |
| `index.html`, `about.html`, `visitor-preview.html` | Guest/public |

Student learning pages use `data-student-only` and the existing student role guard.
