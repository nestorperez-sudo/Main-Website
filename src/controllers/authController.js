const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { usersModel } = require("../models");
const { validateUser, validateLogin } = require("../validators/usersValidator");
const { checkEmailFree } = require("./emailCheck");

// Same cost factor as POST /api/users and as the hashes in seed.sql.
const BCRYPT_ROUNDS = 10;

// The token only carries the user's id. It is signed with the secret from .env,
// so nobody can change the id without the signature check failing.
function makeToken(user) {
    return jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "24h" });
}

// POST /api/auth/signup   { name, email, password } -> 201 { token, user }
// Same steps as POST /api/users (validate, email free, hash, insert), plus a token,
// so the new user is logged in straight away.
async function signup(req, res) {
    const { valid, errors, value } = checkEmailFree(validateUser(req.body, { requirePassword: true }));
    if (!valid) {
        return res.status(400).json({ errors });
    }

    const { password, ...profile } = value;
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const user = usersModel.insert(profile, passwordHash);
    res.status(201).location(`/api/users/${user.id}`).json({ token: makeToken(user), user });
}

// POST /api/auth/login   { email, password } -> 200 { token, user }
async function login(req, res) {
    const { valid, errors, value } = validateLogin(req.body);
    if (!valid) {
        return res.status(400).json({ errors });
    }

    const found = usersModel.findByEmailWithHash(value.email);

    // bcrypt.compare hashes the password the same way and compares the results.
    // Unknown email and wrong password get the SAME answer, so the response
    // does not reveal which emails have an account.
    const passwordMatches = found !== null && (await bcrypt.compare(value.password, found.passwordHash));
    if (!passwordMatches) {
        return res.status(401).json({ error: "Invalid email or password." });
    }

    // Take passwordHash out: the response only contains the public profile.
    const { passwordHash, ...user } = found;
    res.json({ token: makeToken(user), user });
}

module.exports = { signup, login };
