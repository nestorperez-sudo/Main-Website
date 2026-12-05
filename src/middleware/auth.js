const jwt = require("jsonwebtoken");

/*
 * requireAuth: put it in front of any route that needs a logged-in user.
 *
 * The client sends the token from /api/auth/login (or signup) in a header:
 *   Authorization: Bearer <token>
 * If the token is missing, badly formed, signed with another secret or
 * expired, the request stops here with 401. Otherwise req.user = { id }
 * tells the controller who is logged in, and the request continues.
 */
function requireAuth(req, res, next) {
    const header = req.get("Authorization") ?? "";
    const [scheme, token] = header.split(" "); // "Bearer abc.def.ghi" -> ["Bearer", "abc.def.ghi"]

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({ error: "Log in first: send the header Authorization: Bearer <token>." });
    }

    let payload;
    try {
        // Checks the signature with our secret and the expiry date.
        // algorithms: only accept the one we sign with (HS256).
        payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    } catch {
        return res.status(401).json({ error: "Invalid or expired token. Log in again." });
    }

    // The id was put in the token by authController (a number, e.g. 1).
    req.user = { id: payload.id };
    next();
}

module.exports = { requireAuth };
