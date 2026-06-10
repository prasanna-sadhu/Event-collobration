const Task = require("../models/Task");
const Comment = require("../models/Comment");
const Event = require("../models/Event");

// Create Task (Admin)
exports.createTask = async (req, res) => {
  try {
    // Check if event exists
    const event = await Event.findById(req.body.event);
    if (!event) return res.status(404).json({ message: "Event not found" });

    // Only Admin or creator who created event can add task
    if (req.user.role !== "Admin" && event.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    const task = await Task.create({
      ...req.body,
    });

    res.status(201).json(task);
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({ message: "Server error while creating task" });
  }
};

// Get Tasks by Event
exports.getTasksByEvent = async (req, res) => {
  try {
    const tasks = await Task.find({ event: req.params.eventId })
      .populate("assignedTo", "name role")
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({ message: "Server error while fetching tasks" });
  }
};

// Get Single Task by ID
exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("assignedTo", "name email role")
      .populate("event", "title date venue");

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json(task);
  } catch (error) {
    console.error("Get task by ID error:", error);
    res.status(500).json({ message: "Server error while fetching task" });
  }
};

// Update Task Status
exports.updateTaskStatus = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Only Admin, or assigned Team Member can update status
    const event = await Event.findById(task.event);
    if (
      req.user.role !== "Admin" &&
      !(req.user.role === "Team Member" && task.assignedTo.toString() === req.user.id)
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    task.status = req.body.status;
    await task.save();
    res.json(task);
  } catch (error) {
    console.error("Update task status error:", error);
    res.status(500).json({ message: "Server error while updating task status" });
  }
};

// Add Comment to Task
exports.addComment = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const comment = await Comment.create({
      task: req.params.taskId,
      user: req.user.id,
      text: req.body.text,
    });

    res.status(201).json(comment);
  } catch (error) {
    console.error("Add comment error:", error);
    res.status(500).json({ message: "Server error while adding comment" });
  }
};

// Update Task (Admin)
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Check if user has permission
    const event = await Event.findById(task.event);
    if (req.user.role !== "Admin" && event.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    Object.assign(task, req.body);
    await task.save();
    res.json(task);
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({ message: "Server error while updating task" });
  }
};

// Delete Task (Admin)
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Only Admin or event creator can delete task
    const event = await Event.findById(task.event);
    if (req.user.role !== "Admin" && event.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    await task.deleteOne();
    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({ message: "Server error while deleting task" });
  }
};