const fs = require("fs");
const path = require("path");

/*
 * Runs the migrations that have not run yet, in number order.
 *
 *   npm run db:migrate   apply pending migrations (keeps the data)
 *   npm run db:reset     delete the database file, apply every migration,
 *                        then load seed.sql (demo data)
 *
 * The table `migrations` remembers which files have already run.
 */

const projectRoot = path.join(__dirname, "..", "..");
const migrationsFolder = path.join(projectRoot, "migrations");
const seedFile = path.join(projectRoot, "seed.sql");

const reset = process.argv.includes("--reset");

// --reset: delete the file BEFORE opening it (connection.js opens it as soon as it is required).
if (reset && process.env.DATABASE_FILE) {
    const databaseFile = path.resolve(projectRoot, process.env.DATABASE_FILE);
    try {
        fs.rmSync(databaseFile, { force: true }); // force: no error if it does not exist
        fs.rmSync(`${databaseFile}-journal`, { force: true });
    } catch (error) {
        console.error(`Could not delete ${databaseFile} (${error.code}). Is the server still running? Stop it and try again.`);
        process.exit(1);
    }
    console.log("Deleted the old database.");
}

const db = require("./connection"); // stops with a clear message if DATABASE_FILE is missing

db.exec("CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY)");

const alreadyRun = db.prepare("SELECT name FROM migrations").all().map((row) => row.name);
const recordMigration = db.prepare("INSERT INTO migrations (name) VALUES (?)");

// "001_init.sql" sorts before "002_users.sql" because the numbers have leading zeros.
const files = fs.readdirSync(migrationsFolder).filter((file) => file.endsWith(".sql")).sort();

let applied = 0;
for (const file of files) {
    if (alreadyRun.includes(file)) {
        continue;
    }
    const sql = fs.readFileSync(path.join(migrationsFolder, file), "utf8");

    // One transaction per file: if any statement fails, nothing from that file
    // is kept and it is not recorded, so it runs again after you fix it.
    const runMigration = db.transaction(() => {
        db.exec(sql);
        recordMigration.run(file);
    });
    runMigration();

    console.log(`Applied ${file}`);
    applied++;
}

if (applied === 0) {
    console.log("No pending migrations.");
}

if (reset) {
    if (fs.existsSync(seedFile)) {
        const loadSeed = db.transaction(() => db.exec(fs.readFileSync(seedFile, "utf8")));
        loadSeed();
        console.log("Loaded seed.sql.");
    } else {
        console.log("No seed.sql yet: the tables are empty.");
    }
}

db.close();
