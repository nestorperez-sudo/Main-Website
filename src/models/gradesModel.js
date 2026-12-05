/*
 * Grades model: the only code that runs SQL on the grades table.
 * Grades have no boolean, so rows come back already in the API's shape.
 */
function createGradesModel(db) {
    const COLUMNS = "id, course_id AS courseId, title, score, weight, type, date";

    const findAllStatement = db.prepare(`SELECT ${COLUMNS} FROM grades ORDER BY id`);
    const findByIdStatement = db.prepare(`SELECT ${COLUMNS} FROM grades WHERE id = ?`);
    const insertStatement = db.prepare(`
        INSERT INTO grades (course_id, title, score, weight, type, date)
        VALUES (?, ?, ?, ?, ?, ?)
    `);
    const replaceStatement = db.prepare(`
        UPDATE grades
        SET course_id = ?, title = ?, score = ?, weight = ?, type = ?, date = ?
        WHERE id = ?
    `);
    const removeStatement = db.prepare("DELETE FROM grades WHERE id = ?");

    function toValues(grade) {
        return [grade.courseId, grade.title, grade.score, grade.weight, grade.type, grade.date];
    }

    function findAll() {
        return findAllStatement.all();
    }

    function findById(id) {
        return findByIdStatement.get(id) ?? null;
    }

    function insert(grade) {
        const result = insertStatement.run(...toValues(grade));
        return findById(result.lastInsertRowid);
    }

    function replace(id, grade) {
        const result = replaceStatement.run(...toValues(grade), id);
        return result.changes === 0 ? null : findById(id);
    }

    function remove(id) {
        return removeStatement.run(id).changes > 0;
    }

    return { findAll, findById, insert, replace, remove };
}

module.exports = createGradesModel;
