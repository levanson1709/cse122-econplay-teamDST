# Routes and roles

| Route | Role |
|---|---|
| `student-courses.html` | Student |
| `student-course.html?id=microeconomics` | Student |
| `student-lesson.html?id=micro-2-1` | Student |
| `student-lesson.html?id=micro-2-2` | Student |
| `student-lesson.html?id=micro-2-3` | Student |
| `student-lesson.html?id=micro-2-4` | Student |
| `profile.html` | Authenticated user; edits own account fields in the demo |
| `teacher-dashboard.html` and teacher tools | Teacher |
| `admin-dashboard.html` and admin tools | Admin |
| `index.html`, `about.html`, `visitor-preview.html` | Guest/public |

Student learning pages use `data-student-only` and the existing student role guard.

Registration allows student accounts immediately and creates teacher requests in `pending` status for admin approval. The approval and role guards are localStorage-based UI behavior only; do not treat them as production authorization.

The course catalogue and chapter outlines are available for both courses. Detailed lesson routing currently covers the four microeconomics chapter 2 sample lessons.
