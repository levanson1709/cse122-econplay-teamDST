# EconPlay data model

## Learning entities

- Course: `id`, `title`, `category`, `description`, `chapterCount`, `availableChapters`, `objectives`.
- Chapter: `id`, `courseId`, `number`, `title`, `description`, `lessonIds`, `prerequisites`, optional `nextChapterId`.
- Lesson: `id`, `courseId`, `chapterId`, `title`, `slug`, `description`, objectives, prerequisites, estimated time, difficulty, sections, formulas, examples, simulation, knowledge check, exercises, summary and previous/next lesson IDs.
- Lesson progress: `userId`, `lessonId`, `state` (`not-started`, `in-progress`, `completed`), start/completion/last studied timestamps, optional last score.

The chapter 2 sample is stored in `data/` JSON and currently mirrored in the learning module to keep the no-build static Live Server flow simple. Browser storage keys are prefixed with `econplay_` and all text is normalized to Unicode NFC.
