-- 002_users.sql: the users resource, which is also the table login uses (Part B).
-- Its own migration, as the brief asks. No other table points to users.
-- The CHECK patterns are explained at the top of 001_init.sql.

CREATE TABLE users (
    id            INTEGER PRIMARY KEY,
    name          TEXT    NOT NULL CHECK (length(name) BETWEEN 1 AND 60),
    -- UNIQUE: login finds a user by email, so two accounts cannot share one.
    -- COLLATE NOCASE: "Alex@Example.com" and "alex@example.com" count as the same email.
    email         TEXT    NOT NULL UNIQUE COLLATE NOCASE CHECK (length(email) BETWEEN 1 AND 100),
    university    TEXT             CHECK (length(university) BETWEEN 1 AND 80),
    degree        TEXT             CHECK (length(degree) BETWEEN 1 AND 80),
    weekly_goal   INTEGER NOT NULL DEFAULT 15 CHECK (weekly_goal BETWEEN 1 AND 80 AND weekly_goal = CAST(weekly_goal AS INTEGER)),
    daily_goal    INTEGER NOT NULL DEFAULT 2 CHECK (daily_goal BETWEEN 1 AND 12 AND daily_goal = CAST(daily_goal AS INTEGER)),
    theme         TEXT    NOT NULL DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
    language      TEXT    NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'es')),
    -- bcrypt hash of the password (never the password itself). Never sent to the client.
    password_hash TEXT    NOT NULL
);
