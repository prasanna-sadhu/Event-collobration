const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema(
  {
    event: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Event",
      required: true 
    },
    participant: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User",
      required: true 
    },
    attended: { 
      type: Boolean, 
      default: false 
    },
  },
  { timestamps: true }
);

// Compound index to prevent duplicate registrations and improve query performance
registrationSchema.index({ event: 1, participant: 1 }, { unique: true });
registrationSchema.index({ event: 1, attended: 1 });

module.exports = mongoose.model("Registration", registrationSchema);