const Event = require("../models/Event");

// Create Event (Admin)
exports.createEvent = async (req, res) => {
  try {
    const { title, description, date, venue } = req.body;

    // Validation
    if (!title || !date || !venue) {
      return res.status(400).json({ message: "Title, date, and venue are required" });
    }

    if (new Date(date) < new Date()) {
      return res.status(400).json({ message: "Event date cannot be in the past" });
    }

    const event = await Event.create({
      ...req.body,
      createdBy: req.user.id,
    });

    res.status(201).json({
      message: "Event created successfully",
      event,
    });
  } catch (error) {
    console.error("Create event error:", error);
    res.status(500).json({ message: "Server error while creating event" });
  }
};

// Get Events (All users see relevant events)
exports.getEvents = async (req, res) => {
  try {
    let events;
    if (req.user.role === "Admin") {
      events = await Event.find().populate("createdBy", "name role");
    } else {
      // Team Member & Participant see all events
      events = await Event.find().populate("createdBy", "name role");
    }
    res.json(events);
  } catch (error) {
    console.error("Get events error:", error);
    res.status(500).json({ message: "Server error while fetching events" });
  }
};

// Get Single Event by ID
exports.getEventById = async (req, res) => {
  try {
    console.log("=== GET EVENT BY ID ===");
    console.log("Request params:", req.params);
    console.log("Event ID:", req.params.id);
    console.log("User:", req.user ? req.user.id : "No user");

    const event = await Event.findById(req.params.id).populate("createdBy", "name email role");
    console.log("Event found:", event ? "Yes" : "No");

    if (!event) {
      console.log("Event not found in database");
      return res.status(404).json({ message: "Event not found" });
    }

    console.log("Event found:", event.title);
    res.json(event);
  } catch (error) {
    console.error("Get event by ID error:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ message: "Server error while fetching event", error: error.message });
  }
};

// Update Event
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Only Admin or event creator can update
    if (req.user.role !== "Admin" && event.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied. Only admin or event creator can update" });
    }

    // Validate date if being updated
    if (req.body.date && new Date(req.body.date) < new Date()) {
      return res.status(400).json({ message: "Event date cannot be in the past" });
    }

    Object.assign(event, req.body);
    await event.save();

    res.json({
      message: "Event updated successfully",
      event,
    });
  } catch (error) {
    console.error("Update event error:", error);
    res.status(500).json({ message: "Server error while updating event" });
  }
};

const Task = require("../models/Task");
const Registration = require("../models/Registration");

// Delete Event
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Only Admin or event creator can delete
    if (req.user.role !== "Admin" && event.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied. Only admin or event creator can delete" });
    }

    // Cascade delete tasks and registrations
    await Task.deleteMany({ event: req.params.id });
    await Registration.deleteMany({ event: req.params.id });

    await event.deleteOne();
    res.json({ message: "Event deleted successfully and associated data cleaned up" });
  } catch (error) {
    console.error("Delete event error:", error);
    res.status(500).json({ message: "Server error while deleting event" });
  }
};