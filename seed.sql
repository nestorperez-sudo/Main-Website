-- seed.sql: demo data, loaded by  npm run db:reset  (after the migrations).
--
-- Dates are relative to the moment db:reset runs, so the dashboard and the
-- schedule always have something to show:
--   date('now', 'localtime')             today
--   date('now', 'localtime', '+3 days')  in three days
--   date('now', 'localtime', '-3 days')  three days ago
-- 'localtime' makes "today" your computer's date, not the UTC date.
-- Grades keep fixed dates: they are past results.
--
-- Ids are written out so the course_id values below are easy to follow.

INSERT INTO courses (id, code, name, instructor, meeting_times, credits, semester, color, archived) VALUES
    (1, 'MAT-201', 'Calculus II',      'Prof. Elena Marín',     'Mon and Wed, 9:00 to 11:00',  6, 'fall-2026',   'blue',   0),
    (2, 'CS-210',  'Data Structures',  'Prof. Daniel Ortega',   'Wed 11:30 and Fri 9:00',      6, 'fall-2026',   'green',  0),
    (3, 'PHY-202', 'Physics II',       'Prof. Sofia Lindqvist', 'Tue 10:00 and Thu lab 10:00', 6, 'fall-2026',   'red',    0),
    (4, 'ECO-101', 'Microeconomics',   'Prof. Marcus Weber',    'Tue 12:30 and Thu 15:00',     6, 'fall-2026',   'violet', 0),
    (5, 'STA-220', 'Statistics',       'Prof. Laura Gil',       'Mon 15:00 and Thu 11:00',     6, 'spring-2027', 'green',  0),
    (6, 'ENG-105', 'Academic English', 'Prof. Hannah Reed',     NULL,                          3, 'fall-2026',   'violet', 1);

INSERT INTO tasks (id, title, course_id, type, priority, due_date, due_time, reminder, description, completed) VALUES
    (1, 'Physics II lab report',        3, 'assignment', 'high',   date('now', 'localtime'),           '23:59', '1-day',  'Write up the pendulum experiment.', 0),
    (2, 'Review calculus chapters 4–5', 1, 'study',      'high',   date('now', 'localtime', '+1 day'),  NULL,    'none',   NULL,                                0),
    (3, 'Microeconomics quiz',          4, 'quiz',       'medium', date('now', 'localtime', '+3 days'), '15:00', '3-days', NULL,                                0),
    (4, 'Calculus II problem set',      1, 'assignment', 'medium', date('now', 'localtime', '+6 days'), '23:59', '1-day',  'Problem set 4, exercises 1–12.',    0),
    (5, 'Data Structures milestone 1',  2, 'project',    'high',   date('now', 'localtime', '+8 days'), NULL,    '1-week', NULL,                                0),
    (6, 'Review lecture notes',         1, 'study',      'low',    date('now', 'localtime', '-3 days'), NULL,    'none',   NULL,                                1),
    (7, 'Read chapter 3',               4, 'reading',    'low',    date('now', 'localtime', '-4 days'), NULL,    'none',   NULL,                                1);

INSERT INTO events (id, title, type, date, start_time, end_time, location, course_id) VALUES
    (1, 'Calculus II lecture',         'class',    date('now', 'localtime'),           '09:00', '11:00', 'Room 204',                1),
    (2, 'Calculus II study session',   'study',    date('now', 'localtime'),           '11:30', '13:00', 'Library, Study Room 3',   1),
    (3, 'Physics II lab',              'class',    date('now', 'localtime'),           '14:00', '16:00', 'Lab 2, Science Building', 3),
    (4, 'Physics II lecture',          'class',    date('now', 'localtime', '+1 day'),  '10:00', '12:00', 'Science Hall, Room 204',  3),
    (5, 'Microeconomics quiz',         'exam',     date('now', 'localtime', '+3 days'), '15:00', '16:00', 'Room 108',                4),
    (6, 'Calculus II problem set due', 'deadline', date('now', 'localtime', '+6 days'), '23:59', NULL,    NULL,                      1),
    (7, 'Calculus II midterm',         'exam',     date('now', 'localtime', '+8 days'), '09:00', '11:00', 'Lecture Hall',            1);

-- Done sessions (9 h in total) are in the last few days; planned ones are ahead.
INSERT INTO study_sessions (id, course_id, date, minutes, done, notes) VALUES
    (1,  1, date('now', 'localtime'),            90, 1, 'Chapter 4 exercises'),
    (2,  3, date('now', 'localtime'),            60, 1, NULL),
    (3,  2, date('now', 'localtime', '-1 day'),  120, 1, 'Linked lists'),
    (4,  1, date('now', 'localtime', '-1 day'),  60, 1, NULL),
    (5,  3, date('now', 'localtime', '-2 days'), 90, 1, 'Lab report draft'),
    (6,  1, date('now', 'localtime', '-3 days'), 60, 1, NULL),
    (7,  4, date('now', 'localtime', '-3 days'), 60, 1, 'Quiz revision'),
    (8,  1, date('now', 'localtime', '+2 days'), 90, 0, 'Midterm practice exam'),
    (9,  1, date('now', 'localtime', '+5 days'), 60, 0, 'Midterm review'),
    (10, 1, date('now', 'localtime', '+7 days'), 60, 0, 'Midterm final review');

INSERT INTO grades (id, course_id, title, score, weight, type, date) VALUES
    (1, 1, 'Problem set 1', 80, 10, 'assignment', '2026-09-28'),
    (2, 1, 'Problem set 2', 88, 10, 'assignment', '2026-10-19'),
    (3, 2, 'Lab exercises', 90, 15, 'assignment', '2026-10-02'),
    (4, 2, 'Quiz 1',        94, 10, 'quiz',       '2026-10-23'),
    (5, 3, 'Lab 1 report',  72, 15, 'assignment', '2026-10-05'),
    (6, 3, 'Quiz 1',        78, 10, 'quiz',       '2026-10-26'),
    (7, 4, 'Quiz 1',        84, 10, 'quiz',       '2026-10-09'),
    (8, 4, 'Case study',    88, 20, 'project',    '2026-10-30');

-- Two demo users. Both passwords are  demo1234  (listed in the README).
-- password_hash holds a bcrypt hash made once with bcryptjs (cost 10), never the password.
INSERT INTO users (id, name, email, university, degree, weekly_goal, daily_goal, theme, language, password_hash) VALUES
    (1, 'Alex Lopez', 'alex@example.com', NULL,                NULL,                   15, 3, 'light',  'en', '$2b$10$Z4hvnXTKWfTNiIGjO19AlOJ.gKzoKLl7unH.i.qFoPyEvLCfPxT0u'),
    (2, 'Sam Rivera', 'sam@example.com',  'CUNEF Universidad', 'Data Science, year 2', 10, 2, 'system', 'es', '$2b$10$ME44/TkIS0zWObCn5NhmIOYqdt0vfGkAffWg.G/8K2EY3WofcNpvC');
