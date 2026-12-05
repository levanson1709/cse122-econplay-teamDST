# EconPlay data model

## Learning entities

- Course: `id`, `title`, `category`, `description`, `chapterCount`, `availableChapters`, `objectives`.
- Chapter: `id`, `courseId`, `number`, `title`, `description`, `lessonIds`, `prerequisites`, optional `nextChapterId`.
- Lesson: `id`, `courseId`, `chapterId`, `title`, `slug`, `description`, objectives, prerequisites, estimated time, difficulty, sections, formulas, examples, simulation, knowledge check, exercises, summary and previous/next lesson IDs.
- Lesson progress: `userId`, `lessonId`, `state` (`not-started`, `in-progress`, `completed`), start/completion/last studied timestamps, optional last score.
- User: existing `id`, `name`, `email`, `password`, `role`, `status`, plus optional `avatar`, `phone`, `approvedAt`. A teacher self-registration creates `role: teacher`, `status: pending`; admin approval changes it to active in this local demo.

The two 10-chapter course outlines are stored in `data/curriculum.json`; detailed lessons are loaded from `data/lessons.json`. The four complete sample lessons currently belong to microeconomics chapter 2. Browser storage keys are prefixed with `econplay_` and stored text is normalized to Unicode NFC. Calculation helpers live in `js/learning-calculations.js` and reject invalid negative inputs or zero denominators where relevant.

Account profile updates and teacher approvals also use the existing `econplay_users` localStorage collection; there is no server-side persistence or authorization in this project.
