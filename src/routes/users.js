const express = require("express");
const controller = require("../controllers/usersController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// Unlike the other resources, reading users also needs a token: the list shows every email.
router.get("/", requireAuth, controller.list);
router.get("/:id", requireAuth, controller.getOne);
router.post("/", requireAuth, controller.create); // needs a token (401 without)
router.put("/:id", requireAuth, controller.replace);
router.delete("/:id", requireAuth, controller.remove);

module.exports = router;
