/*
 * Events model: the only code that runs SQL on the events table.
 * Events have no boolean, so rows come back from SQLite already in the API's shape.
 */
function createEventsModel(db) {
    const COLUMNS = `id, title, type, date, start_time AS startTime, end_time AS endTime,
                     location, course_id AS courseId`;

    const findAllStatement = db.prepare(`SELECT ${COLUMNS} FROM events ORDER BY id`);
    const findByIdStatement = db.prepare(`SELECT ${COLUMNS} FROM events WHERE id = ?`);
    const insertStatement = db.prepare(`
        INSERT INTO events (title, type, date, start_time, end_time, location, course_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const replaceStatement = db.prepare(`
        UPDATE events
        SET title = ?, type = ?, date = ?, start_time = ?, end_time = ?, location = ?, course_id = ?
        WHERE id = ?
    `);
    const removeStatement = db.prepare("DELETE FROM events WHERE id = ?");

    function toValues(event) {
        return [event.title, event.type, event.date, event.startTime, event.endTime, event.location, event.courseId];
    }

    function findAll() {
        return findAllStatement.all();
    }

    // .get() returns undefined when nothing matches; the API wants null.
    function findById(id) {
        return findByIdStatement.get(id) ?? null;
    }

    function insert(event) {
        const result = insertStatement.run(...toValues(event));
        return findById(result.lastInsertRowid);
    }

    function replace(id, event) {
        const result = replaceStatement.run(...toValues(event), id);
        return result.changes === 0 ? null : findById(id);
    }

    function remove(id) {
        return removeStatement.run(id).changes > 0;
    }

    return { findAll, findById, insert, replace, remove };
}

module.exports = createEventsModel;
