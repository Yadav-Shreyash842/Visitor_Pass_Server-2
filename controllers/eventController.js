const Event = require("../Models/Event");

// Public — check if any event is currently active (used by QR scanner page on load)
exports.getActiveEvent = async (req, res) => {
    try {
        const now = new Date();
        const event = await Event.findOne({
            isActive: true,
            startTime: { $lte: now },
            endTime: { $gte: now }
        });
        if (!event) return res.json({ active: false });
        res.json({ active: true, event });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin — get all events
exports.getAllEvents = async (req, res) => {
    try {
        const events = await Event.find()
            .populate("createdBy", "name")
            .sort({ createdAt: -1 });
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin — create event
exports.createEvent = async (req, res) => {
    try {
        const { name, description, startTime, endTime, isActive } = req.body;
        const event = await Event.create({
            name,
            description,
            startTime,
            endTime,
            isActive: isActive || false,
            createdBy: req.user.id
        });
        res.status(201).json(event);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin — toggle event active/inactive
exports.toggleEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ message: "Event not found" });

        // If activating this event, deactivate all others first
        if (!event.isActive) {
            await Event.updateMany({ _id: { $ne: event._id } }, { isActive: false });
        }

        event.isActive = !event.isActive;
        await event.save();
        res.json({ message: `Event ${event.isActive ? "activated" : "deactivated"}`, event });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin — delete event
exports.deleteEvent = async (req, res) => {
    try {
        const event = await Event.findByIdAndDelete(req.params.id);
        if (!event) return res.status(404).json({ message: "Event not found" });
        res.json({ message: "Event deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
