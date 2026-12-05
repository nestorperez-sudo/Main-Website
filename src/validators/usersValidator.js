const { text, number, oneOf, collect, asObject } = require("./rules");

// Closed sets. The settings form uses exactly these values.
const THEMES = ["light", "dark", "system"];
const LANGUAGES = ["en", "es"];

// Simple format check: something@something.something, no spaces.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/*
 * Password rule, used only when an account is created.
 * Not trimmed: spaces are part of a password. At most 72 characters
 * because bcrypt ignores anything after its first 72 bytes.
 */
function password(input) {
    if (input === undefined || input === null || input === "") {
        return { error: "This field is required." };
    }
    if (typeof input !== "string") {
        return { error: "Must be text." };
    }
    if (input.length < 8) {
        return { error: "Must be at least 8 characters." };
    }
    if (input.length > 72) {
        return { error: "Must be at most 72 characters." };
    }
    return { value: input };
}

/*
 * Validates the body of POST and PUT /api/users.
 * Returns { valid, errors: [{ field, message }], value } (value = known fields only).
 *
 * POST calls it with { requirePassword: true }: a new account needs a password.
 * PUT calls it without: editing the profile never changes the password, so a
 * password sent to PUT is stripped like any unknown field.
 */
function validateUser(body, { requirePassword = false } = {}) {
    const input = asObject(body);

    const checks = {
        name: text(input.name, { required: true, max: 60 }),
        email: text(input.email, {
            required: true,
            max: 100,
            pattern: EMAIL_PATTERN,
            patternMessage: "Must be a valid email address."
        }),
        university: text(input.university, { max: 80 }),
        degree: text(input.degree, { max: 80 }),
        weeklyGoal: number(input.weeklyGoal, { integer: true, min: 1, max: 80, defaultValue: 15 }),
        dailyGoal: number(input.dailyGoal, { integer: true, min: 1, max: 12, defaultValue: 2 }),
        theme: oneOf(input.theme, THEMES, { defaultValue: "system" }),
        language: oneOf(input.language, LANGUAGES, { defaultValue: "en" })
    };

    if (requirePassword) {
        checks.password = password(input.password);
    }

    return collect(checks);
}

module.exports = { validateUser, THEMES, LANGUAGES };
