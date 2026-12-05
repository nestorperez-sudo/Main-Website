// The secret that signs login tokens comes only from .env, never from the code.
// Without it no token could be created or checked, so refuse to start.
if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not set. Copy .env.example to .env and set a long random value (see README).");
    process.exit(1);
}

const app = require("./app");

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Study Flow running at http://localhost:${PORT}`);
});
