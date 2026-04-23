const CheckLog = require ("../Models/Checklog");
const Pass = require ("../Models/Pass");
const Visitor = require ("../Models/Visitor");
const Event = require ("../Models/Event");

const checkIn = async (req, res) => {
  try {
    const { passCode, otpVerified } = req.body;

    // Check if a special event is currently active
    const now = new Date();
    const activeEvent = await Event.findOne({
      isActive: true,
      startTime: { $lte: now },
      endTime: { $gte: now }
    });

    // If special event is active, OTP must have been verified
    if (activeEvent && !otpVerified) {
      return res.status(403).json({
        message: "Special event active. OTP verification required.",
        requireOTP: true,
        eventName: activeEvent.name
      });
    }

    const pass = await Pass.findOne({ passCode }).populate("visitor", "name email phone photo");
    if (!pass) return res.status(404).json({ message: "Pass not found" });

    if (now > new Date(pass.validTo)) {
      return res.status(400).json({ message: "Pass has expired" });
    }
    if (now < new Date(pass.validFrom)) {
      return res.status(400).json({ message: "Pass is not yet valid" });
    }

    const log = await CheckLog.create({
      visitor: pass.visitor._id || pass.visitor,
      pass: pass._id,
      checkInTime: new Date(),
      scannedBy: req.user.id,
      status: "checked-in",
    });

    await Visitor.findByIdAndUpdate(pass.visitor._id || pass.visitor, { status: "checked-in" });

    res.status(201).json({
      message: "Check-in successful!",
      log,
      visitor: pass.visitor
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const checkOut = async (req, res) => {
  try {
    const log = await CheckLog.findById(req.params.logId);
    if (!log) return res.status(404).json({ message: "Log not found" });

    log.checkOutTime = new Date();
    log.status = "checked-out";
    await log.save();

    await Visitor.findByIdAndUpdate(log.visitor, { status: "checked-out" });

    res.json({ message: "Check-out successful!", log });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const getAllLogs = async (req, res) => {
  try {
    const logs = await CheckLog.find()
      .populate("visitor", "name email phone")
      .populate("scannedBy", "name")
      .sort({ createdAt: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { checkIn, checkOut, getAllLogs };