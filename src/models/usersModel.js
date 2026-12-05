/*
 * Users model: the only code that runs SQL on the users table.
 *
 * password_hash is NOT in COLUMNS, so these methods never return it.
 * The ONE exception is findByEmailWithHash, used only by login to compare passwords.
 */
function createUsersModel(db) {
    const COLUMNS = `id, name, email, university, degree, weekly_goal AS weeklyGoal,
                     daily_goal AS dailyGoal, theme, language`;

    const findAllStatement = db.prepare(`SELECT ${COLUMNS} FROM users ORDER BY id`);
    const findByIdStatement = db.prepare(`SELECT ${COLUMNS} FROM users WHERE id = ?`);
    // The email column is COLLATE NOCASE, so this match ignores upper/lower case.
    const findByEmailStatement = db.prepare(`SELECT ${COLUMNS} FROM users WHERE email = ?`);
    const findByEmailWithHashStatement = db.prepare(
        `SELECT ${COLUMNS}, password_hash AS passwordHash FROM users WHERE email = ?`
    );
    const insertStatement = db.prepare(`
        INSERT INTO users (name, email, university, degree, weekly_goal, daily_goal, theme, language, password_hash)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    // No password_hash here: editing the profile never changes the password.
    const replaceStatement = db.prepare(`
        UPDATE users
        SET name = ?, email = ?, university = ?, degree = ?, weekly_goal = ?, daily_goal = ?, theme = ?, language = ?
        WHERE id = ?
    `);
    const removeStatement = db.prepare("DELETE FROM users WHERE id = ?");

    function toValues(user) {
        return [user.name, user.email, user.university, user.degree, user.weeklyGoal, user.dailyGoal, user.theme, user.language];
    }

    function findAll() {
        return findAllStatement.all();
    }

    function findById(id) {
        return findByIdStatement.get(id) ?? null;
    }

    // Used to check that an email is not taken before saving (-> 400 instead of a UNIQUE error).
    function findByEmail(email) {
        return findByEmailStatement.get(email) ?? null;
    }

    // ONLY for login: the same user plus passwordHash, so bcrypt can compare it.
    // The login controller removes passwordHash before sending anything back.
    function findByEmailWithHash(email) {
        return findByEmailWithHashStatement.get(email) ?? null;
    }

    // passwordHash is the bcrypt hash made by the controller (Part B), never the password.
    function insert(user, passwordHash) {
        const result = insertStatement.run(...toValues(user), passwordHash);
        return findById(result.lastInsertRowid);
    }

    function replace(id, user) {
        const result = replaceStatement.run(...toValues(user), id);
        return result.changes === 0 ? null : findById(id);
    }

    function remove(id) {
        return removeStatement.run(id).changes > 0;
    }

    return { findAll, findById, findByEmail, findByEmailWithHash, insert, replace, remove };
}

module.exports = createUsersModel;
