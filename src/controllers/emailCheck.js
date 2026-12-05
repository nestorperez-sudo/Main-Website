const { usersModel } = require("../models");

/*
 * Same idea as courseCheck.js: the validator only checks the email's shape.
 * Whether another account already uses it depends on the stored data, so the
 * controller checks it here and adds the problem to the same error list.
 * Without this check the UNIQUE constraint would stop the insert, but the
 * client would get a 500 instead of a message next to the email field.
 *
 * ownId: when a user edits their own profile (PUT), keeping their own email is fine.
 */
function checkEmailFree(result, ownId = null) {
    const { email } = result.value;

    // Skip when email is missing or already failed its own check.
    if (email) {
        const existing = usersModel.findByEmail(email);
        if (existing && existing.id !== ownId) {
            result.errors.push({ field: "email", message: "This email is already registered." });
            result.valid = false;
        }
    }
    return result;
}

module.exports = { checkEmailFree };
