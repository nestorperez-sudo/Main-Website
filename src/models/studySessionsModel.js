/*
 * Study sessions model: the only code that runs SQL on the study_sessions table.
 */
function createStudySessionsModel(db) {
    const COLUMNS = "id, course_id AS courseId, date, minutes, done, notes";

    const findAllStatement = db.prepare(`SELECT ${COLUMNS} FROM study_sessions ORDER BY id`);
    const findByIdStatement = db.prepare(`SELECT ${COLUMNS} FROM study_sessions WHERE id = ?`);
    const insertStatement = db.prepare(`
        INSERT INTO study_sessions (course_id, date, minutes, done, notes)
        VALUES (?, ?, ?, ?, ?)
    `);
    const replaceStatement = db.prepare(`
        UPDATE study_sessions
        SET course_id = ?, date = ?, minutes = ?, done = ?, notes = ?
        WHERE id = ?
    `);
    const removeStatement = db.prepare("DELETE FROM study_sessions WHERE id = ?");

    function toSession(row) {
        if (!row) {
            return null;
        }
        return { ...row, done: row.done === 1 };
    }

    function toValues(session) {
        return [session.courseId, session.date, session.minutes, session.done ? 1 : 0, session.notes];
    }

    function findAll() {
        return findAllStatement.all().map(toSession);
    }

    function findById(id) {
        return toSession(findByIdStatement.get(id));
    }

    function insert(session) {
        const result = insertStatement.run(...toValues(session));
        return findById(result.lastInsertRowid);
    }

    function replace(id, session) {
        const result = replaceStatement.run(...toValues(session), id);
        return result.changes === 0 ? null : findById(id);
    }

    function remove(id) {
        return removeStatement.run(id).changes > 0;
    }

    return { findAll, findById, insert, replace, remove };
}

module.exports = createStudySessionsModel;
