const bcrypt = require("bcryptjs");
const { usersModel } = require("../models");
const { validateUser } = require("../validators/usersValidator");
const { checkEmailFree } = require("./emailCheck");

const parseId = (req) => Number(req.params.id); // "abc" -> NaN -> matches nothing -> 404

// Cost factor for bcrypt: each +1 doubles the work. 10 takes well under a second.
const BCRYPT_ROUNDS = 10;

// GET /api/users   (never includes password_hash: the model does not select it)
function list(req, res) {
    res.json(usersModel.findAll());
}

// GET /api/users/:id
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

// PUT /api/users/:id   (replaces the profile; never changes the password)
function replace(req, res) {
    const id = parseId(req);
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

// DELETE /api/users/:id   (used by Delete account in settings)
function remove(req, res) {
    if (!usersModel.remove(parseId(req))) {
        return res.status(404).json({ error: "Not found" });
    }
    res.status(204).end();
}

module.exports = { list, getOne, create, replace, remove };
