const path = require("path");
const Database = require("better-sqlite3");

/*
 * Opens the SQLite database ONCE. Node caches modules, so every file that
 * requires this one gets the same connection.
 *
 * The file name comes from .env (DATABASE_FILE), never from the code.
 * A relative path is read from the project root, so it works no matter
 * which folder the command is run from.
 */

if (!process.env.DATABASE_FILE) {
    console.error("DATABASE_FILE is not set. Copy .env.example to .env (see README).");
    process.exit(1);
}

const projectRoot = path.join(__dirname, "..", "..");
const databaseFile = path.resolve(projectRoot, process.env.DATABASE_FILE);

// Creates the file if it does not exist yet.
const db = new Database(databaseFile);

// SQLite does NOT check foreign keys unless we turn them on, on every connection.
// Without this, ON DELETE CASCADE and "course_id must exist" would be ignored.
db.pragma("foreign_keys = ON");

module.exports = db;
