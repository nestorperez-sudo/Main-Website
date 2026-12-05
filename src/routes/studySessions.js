const express = require("express");
const controller = require("../controllers/studySessionsController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", controller.list);
router.get("/:id", controller.getOne);
router.post("/", requireAuth, controller.create); // needs a token (401 without)
router.put("/:id", requireAuth, controller.replace);
router.delete("/:id", requireAuth, controller.remove);

module.exports = router;
