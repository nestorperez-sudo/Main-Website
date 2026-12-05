const { studySessionsModel } = require("../models");
const { validateStudySession } = require("../validators/studySessionsValidator");
const { checkCourseExists } = require("./courseCheck");

const parseId = (req) => Number(req.params.id); // "abc" -> NaN -> matches nothing -> 404

// Body shape (validator) + the course must exist (database).
const validate = (body) => checkCourseExists(validateStudySession(body));

// GET /api/study-sessions
function list(req, res) {
    res.json(studySessionsModel.findAll());
}

// GET /api/study-sessions/:id
function getOne(req, res) {
    const session = studySessionsModel.findById(parseId(req));
    if (!session) {
        return res.status(404).json({ error: "Not found" });
    }
    res.json(session);
}

// POST /api/study-sessions
function create(req, res) {
    const { valid, errors, value } = validate(req.body);
    if (!valid) {
        return res.status(400).json({ errors });
    }

    const session = studySessionsModel.insert(value);
    res.status(201).location(`/api/study-sessions/${session.id}`).json(session);
}

// PUT /api/study-sessions/:id   (replaces the whole session)
function replace(req, res) {
    const id = parseId(req);
    if (!studySessionsModel.findById(id)) {
        return res.status(404).json({ error: "Not found" });
    }

    const { valid, errors, value } = validate(req.body);
    if (!valid) {
        return res.status(400).json({ errors });
    }

    res.json(studySessionsModel.replace(id, value));
}

// DELETE /api/study-sessions/:id
function remove(req, res) {
    if (!studySessionsModel.remove(parseId(req))) {
        return res.status(404).json({ error: "Not found" });
    }
    res.status(204).end();
}

module.exports = { list, getOne, create, replace, remove };
