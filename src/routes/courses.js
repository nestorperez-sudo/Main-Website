const express = require("express");
const controller = require("../controllers/coursesController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", controller.list);
router.get("/stats", controller.stats); // must come before /:id, or "stats" would be read as an id
router.get("/:id", controller.getOne);
router.post("/", requireAuth, controller.create); // needs a token (401 without)
router.put("/:id", requireAuth, controller.replace);
router.delete("/:id", requireAuth, controller.remove);

module.exports = router;
