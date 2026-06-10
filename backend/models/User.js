const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false // Don't return password by default
    },
    role: {
      type: String,
      enum: ["Admin", "Team Member", "Participant"],
      default: "Participant",
    },
  },
  { timestamps: true }
);

// Index for efficient queries (email index is auto-created by unique: true)
userSchema.index({ role: 1 });

module.exports = mongoose.model("User", userSchema);