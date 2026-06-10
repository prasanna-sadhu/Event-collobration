import React, { useState, useEffect } from "react";
import { createTask, updateTask, getTasksByEvent } from "../../api/tasks";
import { getEvents } from "../../api/events";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const TaskForm = () => {
  const navigate = useNavigate();
  const { taskId, eventId } = useParams();
  const [events, setEvents] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(eventId || "");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    deadline: "",
    assignedTo: "",
    status: "To Do",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Always fetch users so they are available for assignment
    fetchUsers();

    if (taskId) {
      loadTask();
    }

    // Fetch events only if not coming from a specific event
    if (!eventId) {
      fetchEvents();
    }
  }, [taskId, eventId]);

  const fetchEvents = async () => {
    try {
      const res = await getEvents();
      setEvents(res.data);
      if (res.data.length > 0 && !selectedEvent) {
        setSelectedEvent(res.data[0]._id);
      }
    } catch (err) {
      console.error("Error fetching events:", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };
      const res = await axios.get("http://localhost:5000/api/users", config);
      // Filter to only show Team Members as requested
      const teamMembers = res.data.filter(user => user.role === "Team Member");
      console.log("Fetched team members for assignment:", teamMembers.length);
      setUsers(teamMembers);
    } catch (err) {
      console.error("Error fetching users:", err);
      setError("Failed to load users list. Assignment may be restricted.");
    }
  };

  const loadTask = async () => {
    try {
      const res = await getTasksByEvent(eventId);
      const task = res.data.find((t) => t._id === taskId);
      if (task) {
        setFormData({
          title: task.title,
          description: task.description,
          deadline: task.deadline?.split("T")[0],
          assignedTo: task.assignedTo?._id || "",
          status: task.status,
        });
      }
    } catch (err) {
      console.error("Error loading task:", err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!formData.title || !formData.deadline) {
      setError("Title and deadline are required");
      setLoading(false);
      return;
    }

    const eventToUse = eventId || selectedEvent;
    if (!eventToUse) {
      setError("Please select an event");
      setLoading(false);
      return;
    }

    try {
      if (taskId) {
        await updateTask(taskId, formData);
        setSuccess("Task updated successfully!");
      } else {
        await createTask({ ...formData, event: eventToUse });
        setSuccess("Task created successfully!");
      }

      setTimeout(() => {
        navigate(eventId ? `/events/${eventId}/tasks` : "/tasks");
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-card">
        <h2 className="form-title">
          {taskId ? "✏️ Edit Task" : "➕ Create New Task"}
        </h2>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit} className="styled-form">
          {!eventId && (
            <div className="form-group">
              <label className="form-label">
                <span className="label-icon">📅</span> Select Event *
              </label>
              <select
                value={selectedEvent}
                onChange={(e) => setSelectedEvent(e.target.value)}
                className="form-select"
                required
                disabled={!!eventId}
              >
                {events.map((event) => (
                  <option key={event._id} value={event._id}>
                    {event.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">📝</span> Task Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="form-input"
              placeholder="Enter task title"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">📄</span> Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="form-textarea"
              placeholder="Enter task description"
              rows="4"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">📅</span> Deadline *
            </label>
            <input
              type="date"
              name="deadline"
              value={formData.deadline}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">👤</span> Assign To
            </label>
            <select
              name="assignedTo"
              value={formData.assignedTo}
              onChange={handleChange}
              className="form-select"
            >
              <option value="">-- Select User (Optional) --</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.name} - {user.role} ({user.email})
                </option>
              ))}
            </select>
          </div>

          {taskId && (
            <div className="form-group">
              <label className="form-label">
                <span className="label-icon">✅</span> Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="form-input"
              >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate(eventId ? `/events/${eventId}/tasks` : "/tasks")}
              className="btn-cancel"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-submit"
              disabled={loading}
            >
              {loading ? "Saving..." : taskId ? "Update Task ✨" : "Create Task 🚀"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
