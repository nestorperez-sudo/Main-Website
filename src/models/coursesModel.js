const { SEMESTERS } = require("../validators/coursesValidator");

/*
 * Courses model: the only code that runs SQL on the courses table.
 * Every value goes through a ? placeholder; better-sqlite3 sends it to SQLite
 * separately from the SQL text, so user input can never change the query.
 */
function createCoursesModel(db) {
    // Column list used by every SELECT. "AS" gives each column the name the API uses.
    const COLUMNS = "id, code, name, instructor, meeting_times AS meetingTimes, credits, semester, color, archived";

    const findByIdStatement = db.prepare(`SELECT ${COLUMNS} FROM courses WHERE id = ?`);
    const insertStatement = db.prepare(`
        INSERT INTO courses (code, name, instructor, meeting_times, credits, semester, color, archived)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const replaceStatement = db.prepare(`
        UPDATE courses
        SET code = ?, name = ?, instructor = ?, meeting_times = ?, credits = ?, semester = ?, color = ?, archived = ?
        WHERE id = ?
    `);
    const removeStatement = db.prepare("DELETE FROM courses WHERE id = ?");

    const countsStatement = db.prepare(`
        SELECT COUNT(*)                  AS total,
               COALESCE(SUM(archived), 0) AS archived,
               COALESCE(SUM(credits), 0)  AS totalCredits
        FROM courses
    `);
    const averageGradeStatement = db.prepare("SELECT ROUND(AVG(score), 1) AS averageGrade FROM grades");
    const bySemesterStatement = db.prepare("SELECT semester, COUNT(*) AS count FROM courses GROUP BY semester");

    // SQLite stores archived as 0/1; the API sends true/false. null stays null (not found).
    function toCourse(row) {
        if (!row) {
            return null;
        }
        return { ...row, archived: row.archived === 1 };
    }

    // Values in the same order as the ? in INSERT and UPDATE.
    function toValues(course) {
        return [
            course.code,
            course.name,
            course.instructor,
            course.meetingTimes,
            course.credits,
            course.semester,
            course.color,
            course.archived ? 1 : 0 // better-sqlite3 cannot bind true/false
        ];
    }

    // filters = { search, semester, archived }, every key optional (already validated).
    function findAll(filters = {}) {
        const conditions = [];
        const values = [];

        if (filters.search) {
            // LIKE is case-insensitive in SQLite; % means "any text" before and after.
            conditions.push("(name LIKE ? OR code LIKE ?)");
            values.push(`%${filters.search}%`, `%${filters.search}%`);
        }
        if (filters.semester) {
            conditions.push("semester = ?");
            values.push(filters.semester);
        }
        if (filters.archived !== undefined) {
            conditions.push("archived = ?");
            values.push(filters.archived ? 1 : 0);
        }

        // Only our own fixed text goes into the SQL string; the values go in `values`.
        const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
        const rows = db.prepare(`SELECT ${COLUMNS} FROM courses ${where} ORDER BY id`).all(...values);
        return rows.map(toCourse);
    }

    function findById(id) {
        return toCourse(findByIdStatement.get(id));
    }

    // `course` is already validated and has no id: SQLite generates it.
    function insert(course) {
        const result = insertStatement.run(...toValues(course));
        return findById(result.lastInsertRowid);
    }

    // Returns the updated course, or null if no course has this id (-> 404).
    function replace(id, course) {
        const result = replaceStatement.run(...toValues(course), id);
        return result.changes === 0 ? null : findById(id);
    }

    // Returns true if a course was deleted, false if the id did not exist (-> 404).
    // ON DELETE CASCADE removes its tasks, events, study sessions and grades.
    function remove(id) {
        return removeStatement.run(id).changes > 0;
    }

    // Computed on every request, never stored.
    function stats() {
        const counts = countsStatement.get();
        const { averageGrade } = averageGradeStatement.get(); // null when there are no grades

        // Start every semester at 0 so it appears even with no courses, then fill in the counts.
        const bySemester = {};
        SEMESTERS.forEach((semester) => {
            bySemester[semester] = 0;
        });
        bySemesterStatement.all().forEach((row) => {
            bySemester[row.semester] = row.count;
        });

        return {
            total: counts.total,
            active: counts.total - counts.archived,
            archived: counts.archived,
            totalCredits: counts.totalCredits,
            averageGrade,
            bySemester
        };
    }

    return { findAll, findById, insert, replace, remove, stats };
}

module.exports = createCoursesModel;
