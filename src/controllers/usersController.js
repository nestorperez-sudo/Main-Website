const bcrypt = require("bcryptjs");
const { usersModel } = require("../models");
const { validateUser } = require("../validators/usersValidator");
const { checkEmailFree } = require("./emailCheck");

const parseId = (req) => Number(req.params.id); // "abc" -> NaN -> matches nothing -> 404

// Rule 2: you may only change or delete YOUR OWN account.
// Both sides are numbers: parseId turns the URL text "2" into 2, and the
// token stores the id as a number. (Comparing "2" with 2 using !== would
// always be "different", so every user would get 403, even on their own account.)
const isOwnAccount = (req, id) => id === req.user.id;

// Cost factor for bcrypt: each +1 doubles the work. 10 takes well under a second.
const BCRYPT_ROUNDS = 10;

// GET /api/users   (needs a token; never includes password_hash: the model does not select it)
function list(req, res) {
    res.json(usersModel.findAll());
}

// GET /api/users/:id   (needs a token)
function getOne(req, res) {
    const user = usersModel.findById(parseId(req));
    if (!user) {
        return res.status(404).json({ error: "Not found" });
    }
    res.json(user);
}

// POST /api/users   (a new account needs a password; only its hash is stored)
// async because bcrypt.hash takes a moment; Express 5 sends any error to the error handler.
async function create(req, res) {
    const { valid, errors, value } = checkEmailFree(validateUser(req.body, { requirePassword: true }));
    if (!valid) {
        return res.status(400).json({ errors });
    }

    // Take the password out of the profile fields, hash it, and never store or send it.
    const { password, ...profile } = value;
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const user = usersModel.insert(profile, passwordHash);
    res.status(201).location(`/api/users/${user.id}`).json(user);
}

// PUT /api/users/:id   (only your own account; replaces the profile; never changes the password)
function replace(req, res) {
    const id = parseId(req);
    // Checked before looking the user up, so other users' ids cannot be probed (403, never 404).
    if (!isOwnAccount(req, id)) {
        return res.status(403).json({ error: "Forbidden" });
    }
    if (!usersModel.findById(id)) {
        return res.status(404).json({ error: "Not found" });
    }

    // Keeping your own email is fine; taking someone else's is not.
    const { valid, errors, value } = checkEmailFree(validateUser(req.body), id);
    if (!valid) {
        return res.status(400).json({ errors });
    }

    res.json(usersModel.replace(id, value));
}

// DELETE /api/users/:id   (only your own account; used by Delete account in settings)
function remove(req, res) {
    const id = parseId(req);
    if (!isOwnAccount(req, id)) {
        return res.status(403).json({ error: "Forbidden" });
    }
    if (!usersModel.remove(id)) {
        return res.status(404).json({ error: "Not found" });
    }
    res.status(204).end();
}

module.exports = { list, getOne, create, replace, remove };
