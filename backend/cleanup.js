const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

// Load models
const Event = require("./models/Event");
const Task = require("./models/Task");
const Registration = require("./models/Registration");

dotenv.config();

const cleanup = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB for cleanup...");

        // Get all event IDs
        const events = await Event.find({}, "_id");
        const eventIds = events.map(e => e._id.toString());
        console.log(`Found ${eventIds.length} active events.`);

        // Cleanup orphan tasks
        const tasks = await Task.find({});
        let tasksDeleted = 0;
        for (const task of tasks) {
            if (!task.event || !eventIds.includes(task.event.toString())) {
                await Task.findByIdAndDelete(task._id);
                tasksDeleted++;
            }
        }
        console.log(`Deleted ${tasksDeleted} orphan tasks.`);

        // Cleanup orphan registrations
        const regs = await Registration.find({});
        let regsDeleted = 0;
        for (const reg of regs) {
            if (!reg.event || !eventIds.includes(reg.event.toString())) {
                await Registration.findByIdAndDelete(reg._id);
                regsDeleted++;
            }
        }
        console.log(`Deleted ${regsDeleted} orphan registrations.`);

        console.log("Cleanup complete!");
        process.exit(0);
    } catch (err) {
        console.error("Cleanup failed:", err);
        process.exit(1);
    }
};

cleanup();
