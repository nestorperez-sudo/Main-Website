const { SEMESTERS, COLORS } = require("../validators/coursesValidator");
const { TASK_TYPES, PRIORITIES, REMINDERS } = require("../validators/tasksValidator");
const { EVENT_TYPES } = require("../validators/eventsValidator");
const { GRADE_TYPES } = require("../validators/gradesValidator");
const { THEMES, LANGUAGES } = require("../validators/usersValidator");

/*
 * GET /api/options: every closed list the client shows in a <select> or as a
 * group of buttons. The VALUES come from the same constants the validators use,
 * so a select can never offer a value the API would reject. Only the labels
 * (what the person reads) are written here.
 */

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

const LABELS = {
    "fall-2026": "Fall 2026",
    "spring-2027": "Spring 2027",
    none: "No reminder",
    "1-day": "1 day before",
    "3-days": "3 days before",
    "1-week": "1 week before",
    system: "Match my device",
    en: "English",
    es: "Español"
};

// ["exam", "quiz"] -> [{ value: "exam", label: "Exam" }, { value: "quiz", label: "Quiz" }]
const toOptions = (values) => values.map((value) => ({ value, label: LABELS[value] ?? capitalize(value) }));

// The tasks page can sort its list; the sorting itself happens in the client.
const TASK_SORTS = [
    { value: "due-asc", label: "Date (earliest first)" },
    { value: "due-desc", label: "Date (latest first)" },
    { value: "subject-asc", label: "Subject (A–Z)" }
];

function list(req, res) {
    res.json({
        semesters: toOptions(SEMESTERS),
        colors: toOptions(COLORS),
        taskTypes: toOptions(TASK_TYPES),
        priorities: toOptions(PRIORITIES),
        reminders: toOptions(REMINDERS),
        eventTypes: toOptions(EVENT_TYPES),
        gradeTypes: toOptions(GRADE_TYPES),
        themes: toOptions(THEMES),
        languages: toOptions(LANGUAGES),
        taskSorts: TASK_SORTS
    });
}

module.exports = { list };
