const express = require("express");
const controller = require("../controllers/optionsController");

// Read-only and public, like the other GETs: the lists of the selects are not secret.
const router = express.Router();

router.get("/", controller.list);

module.exports = router;
