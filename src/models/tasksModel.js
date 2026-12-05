/*
 * Tasks model: the only code that runs SQL on the tasks table.
 * Same pattern as coursesModel.js: ? placeholders, camelCase names, 0/1 <-> false/true.
 */
function createTasksModel(db) {
    const COLUMNS = `id, title, course_id AS courseId, type, priority, due_date AS dueDate,
                     due_time AS dueTime, reminder, description, completed`;

    const findAllStatement = db.prepare(`SELECT ${COLUMNS} FROM tasks ORDER BY id`);
    const findByIdStatement = db.prepare(`SELECT ${COLUMNS} FROM tasks WHERE id = ?`);
    const insertStatement = db.prepare(`
        INSERT INTO tasks (title, course_id, type, priority, due_date, due_time, reminder, description, completed)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const replaceStatement = db.prepare(`
        UPDATE tasks
        SET title = ?, course_id = ?, type = ?, priority = ?, due_date = ?, due_time = ?,
            reminder = ?, description = ?, completed = ?
        WHERE id = ?
    `);
    const removeStatement = db.prepare("DELETE FROM tasks WHERE id = ?");

    function toTask(row) {
        if (!row) {
            return null;
        }
        return { ...row, completed: row.completed === 1 };
    }

    function toValues(task) {
        return [
            task.title,
            task.courseId,
            task.type,
            task.priority,
            task.dueDate,
            task.dueTime,
            task.reminder,
            task.description,
            task.completed ? 1 : 0
        ];
    }

    function findAll() {
        return findAllStatement.all().map(toTask);
    }

    function findById(id) {
        return toTask(findByIdStatement.get(id));
    }

    function insert(task) {
        const result = insertStatement.run(...toValues(task));
        return findById(result.lastInsertRowid);
    }

    function replace(id, task) {
        const result = replaceStatement.run(...toValues(task), id);
        return result.changes === 0 ? null : findById(id);
    }

    function remove(id) {
        return removeStatement.run(id).changes > 0;
    }

    return { findAll, findById, insert, replace, remove };
}

module.exports = createTasksModel;
