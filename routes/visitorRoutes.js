const express = require ("express")
const router = express.Router();
const authMiddleware = require ("../middleware/authMiddleware");
const roleMiddleware = require ("../middleware/roleMiddleware")

const { getAllVisitors, createVisitor, getVisitors, getVisitorById, updateVisitor, deleteVisitor, approveVisitor, rejectVisitor, lookupByPhone, sendOTP, verifyOTP, getWatchmanVisitors } = require("../controllers/visitorController");

// Public routes (no auth) — used by visitor registration form
router.get("/lookup", lookupByPhone);
router.post("/send-otp", sendOTP);
router.post("/verify-otp", verifyOTP);
router.post("/createVisitor", createVisitor);

// Watchman — create visitor at gate + view own created visitors
router.post("/watchman/create", authMiddleware, roleMiddleware("watchman"), createVisitor);
router.get("/watchman/mine", authMiddleware, roleMiddleware("watchman"), getWatchmanVisitors);

// Auth required routes
router.get("/", authMiddleware, roleMiddleware("admin", "security", "employee", "visitor"), getAllVisitors);
router.get("/all", authMiddleware, roleMiddleware("admin", "security", "employee", "watchman"), getVisitors);
router.get("/:id", authMiddleware, roleMiddleware("admin", "security", "employee", "watchman"), getVisitorById);
router.put("/:id", authMiddleware, roleMiddleware("admin", "employee"), updateVisitor);
router.patch("/:id/approve", authMiddleware, roleMiddleware("admin", "security"), approveVisitor);
router.patch("/:id/reject", authMiddleware, roleMiddleware("admin", "security"), rejectVisitor);
router.delete("/:id", authMiddleware, roleMiddleware("admin"), deleteVisitor);

module.exports = router;