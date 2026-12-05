-- 001_init.sql: one table per resource (users comes in 002_users.sql).
--
-- How to read the CHECKs:
--   * A CHECK only fails when its condition is FALSE. When the column is NULL
--     the condition is NULL (unknown), so optional columns can be left empty.
--   * Optional text uses  length(col) BETWEEN 1 AND n:  NULL is allowed, but an
--     empty string '' is not (the validators store a missing value as NULL).
--   * Whole numbers use  col = CAST(col AS INTEGER):  SQLite would otherwise
--     keep 6.5 in an INTEGER column; CAST(6.5) is 6, so 6.5 = 6 is false.
--   * Dates use  col IS date(col): date() rewrites a valid YYYY-MM-DD to itself,
--     turns 2026-02-30 into 2026-03-02 and anything else into NULL. "IS" is
--     like "=" but also compares NULLs, so a badly written date is rejected.
--   * Times use  col IS strftime('%H:%M', col)  for the same reason (rejects 9:30, 24:00).
--   * Booleans are INTEGER 0 or 1; the models turn them into false / true.

CREATE TABLE courses (
    id            INTEGER PRIMARY KEY,
    code          TEXT    NOT NULL CHECK (length(code) BETWEEN 3 AND 10
                                          AND code NOT GLOB '*[^A-Za-z0-9-]*'),
    name          TEXT    NOT NULL CHECK (length(name) BETWEEN 1 AND 60),
    instructor    TEXT    NOT NULL CHECK (length(instructor) BETWEEN 1 AND 60),
    meeting_times TEXT             CHECK (length(meeting_times) BETWEEN 1 AND 80),
    credits       INTEGER NOT NULL CHECK (credits BETWEEN 1 AND 12 AND credits = CAST(credits AS INTEGER)),
    semester      TEXT    NOT NULL CHECK (semester IN ('fall-2026', 'spring-2027')),
    color         TEXT    NOT NULL CHECK (color IN ('blue', 'green', 'red', 'violet')),
    archived      INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1))
);

CREATE TABLE tasks (
    id          INTEGER PRIMARY KEY,
    title       TEXT    NOT NULL CHECK (length(title) BETWEEN 1 AND 100),
    -- CASCADE: courseId is required, so a task cannot exist without its course.
    course_id   INTEGER NOT NULL REFERENCES courses (id) ON DELETE CASCADE,
    type        TEXT    NOT NULL CHECK (type IN ('assignment', 'exam', 'project', 'personal', 'quiz', 'study', 'reading')),
    priority    TEXT    NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
    due_date    TEXT    NOT NULL CHECK (due_date IS date(due_date)),
    due_time    TEXT             CHECK (due_time IS NULL OR due_time IS strftime('%H:%M', due_time)),
    reminder    TEXT    NOT NULL DEFAULT 'none' CHECK (reminder IN ('none', '1-day', '3-days', '1-week')),
    description TEXT             CHECK (length(description) BETWEEN 1 AND 500),
    completed   INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1))
);

CREATE TABLE events (
    id         INTEGER PRIMARY KEY,
    title      TEXT    NOT NULL CHECK (length(title) BETWEEN 1 AND 80),
    type       TEXT    NOT NULL CHECK (type IN ('class', 'study', 'exam', 'deadline')),
    date       TEXT    NOT NULL CHECK (date IS date(date)),
    start_time TEXT    NOT NULL CHECK (start_time IS strftime('%H:%M', start_time)),
    end_time   TEXT             CHECK (end_time IS NULL OR end_time IS strftime('%H:%M', end_time)),
    location   TEXT             CHECK (length(location) BETWEEN 1 AND 80),
    -- CASCADE: an event linked to a course (its lectures, its exam) means nothing
    -- once the course is gone. Events without a course (NULL) are not affected.
    course_id  INTEGER          REFERENCES courses (id) ON DELETE CASCADE,
    -- "HH:MM" text compares correctly ("09:30" < "11:00"). NULL end_time passes.
    CHECK (end_time > start_time)
);

CREATE TABLE study_sessions (
    id        INTEGER PRIMARY KEY,
    -- CASCADE: courseId is required; a session of a deleted course would point to nothing.
    course_id INTEGER NOT NULL REFERENCES courses (id) ON DELETE CASCADE,
    date      TEXT    NOT NULL CHECK (date IS date(date)),
    minutes   INTEGER NOT NULL CHECK (minutes BETWEEN 5 AND 600 AND minutes = CAST(minutes AS INTEGER)),
    done      INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1)),
    notes     TEXT             CHECK (length(notes) BETWEEN 1 AND 200)
);

CREATE TABLE grades (
    id        INTEGER PRIMARY KEY,
    -- CASCADE: courseId is required, and averageGrade in /stats must not count
    -- grades of a course that no longer exists.
    course_id INTEGER NOT NULL REFERENCES courses (id) ON DELETE CASCADE,
    title     TEXT    NOT NULL CHECK (length(title) BETWEEN 1 AND 80),
    score     REAL    NOT NULL CHECK (score BETWEEN 0 AND 100),
    weight    REAL    NOT NULL CHECK (weight BETWEEN 0 AND 100),
    type      TEXT    NOT NULL CHECK (type IN ('exam', 'assignment', 'project', 'quiz')),
    date      TEXT    NOT NULL CHECK (date IS date(date))
);
