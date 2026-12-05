const { coursesModel } = require("../models");
const { validateCourse, validateCourseQuery } = require("../validators/coursesValidator");

// "7" -> 7. Anything that isn't a whole number becomes NaN, which matches no
// course, so /api/courses/abc simply returns 404.
const parseId = (req) => Number(req.params.id);

// GET /api/courses?search=&semester=&archived=   (filters combine; the filtering runs in SQL)
function list(req, res) {
    const { valid, errors, filters } = validateCourseQuery(req.query);
    if (!valid) {
        return res.status(400).json({ errors });
    }
    res.json(coursesModel.findAll(filters));
}

// GET /api/courses/stats   (computed in SQL on every request, never stored)
function stats(req, res) {
    res.json(coursesModel.stats());
}

// GET /api/courses/:id
function getOne(req, res) {
    const course = coursesModel.findById(parseId(req));
    if (!course) {
        return res.status(404).json({ error: "Not found" });
    }
    res.json(course);
}

// POST /api/courses
function create(req, res) {
    const { valid, errors, value } = validateCourse(req.body);
    if (!valid) {
        return res.status(400).json({ errors });
    }

    const course = coursesModel.insert(value);
    res.status(201).location(`/api/courses/${course.id}`).json(course);
}

// PUT /api/courses/:id   (replaces the whole course)
function replace(req, res) {
    const id = parseId(req);
    if (!coursesModel.findById(id)) {
        return res.status(404).json({ error: "Not found" });
    }

    const { valid, errors, value } = validateCourse(req.body);
    if (!valid) {
        return res.status(400).json({ errors });
    }

    res.json(coursesModel.replace(id, value));
}

// DELETE /api/courses/:id
// The database deletes the course's tasks, events, study sessions and grades
// too (ON DELETE CASCADE in migrations/001_init.sql).
function remove(req, res) {
    if (!coursesModel.remove(parseId(req))) {
        return res.status(404).json({ error: "Not found" });
    }
    res.status(204).end();
}

module.exports = { list, stats, getOne, create, replace, remove };
