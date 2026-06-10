const Announcement = require("../models/Announcement");
const Event = require("../models/Event");

// Create Announcement (Admin)
exports.createAnnouncement = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    // Only Admin or event creator can create announcement
    if (req.user.role !== "Admin" && event.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    const ann = await Announcement.create({
      event: req.params.eventId,
      message: req.body.message,
      createdBy: req.user.id,
    });

    res.status(201).json(ann);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Announcements (All logged-in users for the event)
exports.getAnnouncements = async (req, res) => {
  try {
    const list = await Announcement.find({ event: req.params.eventId }).sort({
      createdAt: -1,
    });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Announcements (for dashboard)
exports.getAllAnnouncements = async (req, res) => {
  try {
    const list = await Announcement.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('event', 'title')
      .populate('createdBy', 'name email');
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get General Announcements (not tied to specific event)
exports.getGeneralAnnouncements = async (req, res) => {
  try {
    const list = await Announcement.find({ event: null })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('createdBy', 'name email');
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};