const User = require("../models/User");
const Event = require("../models/Event");
const Task = require("../models/Task");
const Announcement = require("../models/Announcement");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register a new user
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User with this email already exists" });
    }

    // Validate role
    const validRoles = ["Admin", "Team Member", "Participant"];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      role,
    });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
};

// Seed test data (for development only)
exports.seedData = async (req, res) => {
  try {
    console.log('🌱 Seeding test data...');

    // Check if already seeded
    const existingEvents = await Event.countDocuments();
    if (existingEvents > 0) {
      return res.status(400).json({ message: "Database already has data. Skipping seed." });
    }

    // Create users with hashed password
    const hashedPassword = await bcrypt.hash("password123", 10);

    const admin = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: hashedPassword,
      role: "Admin"
    });



    const teamMember = await User.create({
      name: "Team Member",
      email: "team@example.com",
      password: hashedPassword,
      role: "Team Member"
    });

    const participant = await User.create({
      name: "Participant User",
      email: "participant@example.com",
      password: hashedPassword,
      role: "Participant"
    });

    // Create events
    const event1 = await Event.create({
      title: "Tech Conference 2026",
      description: "Annual technology conference featuring latest innovations in software development, AI, and cloud computing.",
      date: new Date("2026-04-15"),
      venue: "Convention Center, New York",
      createdBy: admin._id
    });

    const event2 = await Event.create({
      title: "Workshop: React Advanced Patterns",
      description: "Hands-on workshop covering advanced React patterns, hooks, and best practices.",
      date: new Date("2026-03-20"),
      venue: "Online (Zoom)",
      createdBy: admin._id
    });

    const event3 = await Event.create({
      title: "Networking Meetup",
      description: "Monthly networking event for developers and tech enthusiasts.",
      date: new Date("2026-03-10"),
      venue: "Downtown Coworking Space",
      createdBy: admin._id
    });

    // Create tasks
    await Task.create({
      title: "Book venue for Tech Conference",
      description: "Contact and finalize booking with Convention Center",
      deadline: new Date("2026-04-01"),
      status: "Completed",
      event: event1._id,
      assignedTo: teamMember._id
    });

    await Task.create({
      title: "Prepare workshop materials",
      description: "Create slides and code examples for React workshop",
      deadline: new Date("2026-03-18"),
      status: "In Progress",
      event: event2._id,
      assignedTo: teamMember._id
    });

    await Task.create({
      title: "Send invitations",
      description: "Email invitations to all registered participants",
      deadline: new Date("2026-03-08"),
      status: "To Do",
      event: event3._id,
      assignedTo: null
    });

    await Task.create({
      title: "Setup registration system",
      description: "Configure online registration platform",
      deadline: new Date("2026-03-25"),
      status: "In Progress",
      event: event1._id,
      assignedTo: teamMember._id
    });

    // Create announcements
    await Announcement.create({
      event: event1._id,
      message: "Early bird registration now open! Get 20% off before March 31st.",
      createdBy: admin._id
    });

    await Announcement.create({
      event: event2._id,
      message: "Workshop materials will be shared one day before the session.",
      createdBy: admin._id
    });

    await Announcement.create({
      event: null,
      message: "Welcome to our Event Management System! Stay tuned for updates.",
      createdBy: admin._id
    });

    console.log('✅ Test data seeded successfully!');
    console.log(`   - Users: 4`);
    console.log(`   - Events: 3`);
    console.log(`   - Tasks: 4`);
    console.log(`   - Announcements: 3`);

    res.json({
      message: "Test data seeded successfully!",
      data: {
        users: 4,
        events: 3,
        tasks: 4,
        announcements: 3
      }
    });
  } catch (error) {
    console.error("Seed error:", error);
    res.status(500).json({ message: error.message });
  }
};
