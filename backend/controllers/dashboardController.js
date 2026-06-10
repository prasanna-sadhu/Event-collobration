const Event = require("../models/Event");
const Task = require("../models/Task");
const Registration = require("../models/Registration");

// Get Dashboard Stats (Role-based)
exports.getStats = async (req, res) => {
  try {
    let events = [];
    let tasks = [];
    let participants = [];

    const User = require("../models/User");

    if (req.user.role === "Admin") {
      const now = new Date();
      events = await Event.find();
      const upcomingEvents = events.filter(e => new Date(e.date) >= now.setHours(0, 0, 0, 0));

      tasks = await Task.find();
      const participantCount = await User.countDocuments({ role: "Participant" });

      return res.json({
        totalEvents: upcomingEvents.length,
        totalParticipants: participantCount,
        totalTasks: tasks.length,
        completedTasks: tasks.filter((t) => t.status === "Completed").length,
        completionRate: tasks.length === 0 ? "0.00" : ((tasks.filter((t) => t.status === "Completed").length / tasks.length) * 100).toFixed(2),
      });
    } else if (req.user.role === "Team Member") {
      // Team Member sees tasks assigned to them
      tasks = await Task.find({ assignedTo: req.user.id });
    } else if (req.user.role === "Participant") {
      // Participant sees events they registered for
      const regs = await Registration.find({ participant: req.user.id });
      const eventIds = regs.map((r) => r.event);
      events = await Event.find({ _id: { $in: eventIds } });
      participants = regs; // only their own registrations
    }

    const totalEvents = events.length;
    const totalParticipants = participants.length;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === "Completed").length;

    const completionRate = totalTasks === 0 ? 0 : (completedTasks / totalTasks) * 100;

    res.json({
      totalEvents,
      totalParticipants,
      totalTasks,
      completedTasks,
      completionRate: completionRate.toFixed(2),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};