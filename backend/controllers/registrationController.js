const Registration = require("../models/Registration");
const Event = require("../models/Event");

// Register for Event (Participant)
exports.registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    // Prevent duplicate registration
    const existing = await Registration.findOne({
      event: req.params.eventId,
      participant: req.user.id,
    });
    if (existing) return res.status(400).json({ message: "Already registered" });

    const reg = await Registration.create({
      event: req.params.eventId,
      participant: req.user.id,
    });

    res.status(201).json(reg);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark Attendance (Admin and Participant)
exports.markAttendance = async (req, res) => {
  try {
    const reg = await Registration.findById(req.params.id);
    if (!reg) return res.status(404).json({ message: "Registration not found" });

    // If participant, they can only mark their own attendance
    if (req.user.role === "Participant" && reg.participant.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied. You can only mark your own attendance." });
    }

    reg.attended = true;
    await reg.save();

    res.json(reg);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Participants List (Admin)
exports.getParticipants = async (req, res) => {
  try {
    const list = await Registration.find({ event: req.params.eventId }).populate(
      "participant",
      "name email"
    );
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get My Registrations (Participant)
exports.getMyRegistrations = async (req, res) => {
  try {
    console.log("=== GET MY REGISTRATIONS ===");
    console.log("User ID from token:", req.user.id);

    const list = await Registration.find({ participant: req.user.id })
      .populate("event")
      .sort({ createdAt: -1 });

    console.log("Found registrations count:", list.length);
    if (list.length > 0) {
      console.log("First registration event:", list[0].event ? list[0].event.title : "NULL EVENT");
    }

    res.json(list);
  } catch (error) {
    console.error("Get my registrations error:", error);
    res.status(500).json({ message: error.message });
  }
};