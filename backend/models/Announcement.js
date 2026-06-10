const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema(
  {
    event: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Event" 
    },
    message: { type: String, required: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Announcement", announcementSchema);