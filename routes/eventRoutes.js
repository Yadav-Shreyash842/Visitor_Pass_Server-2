const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const { getActiveEvent, getAllEvents, createEvent, toggleEvent, deleteEvent } = require("../controllers/eventController");

// Public — scanner page calls this on load to know if special event is active
router.get("/active", getActiveEvent);

// Admin/security only
router.get("/", authMiddleware, authorize("admin", "security"), getAllEvents);
router.post("/", authMiddleware, authorize("admin"), createEvent);
router.patch("/:id/toggle", authMiddleware, authorize("admin"), toggleEvent);
router.delete("/:id", authMiddleware, authorize("admin"), deleteEvent);

module.exports = router;
