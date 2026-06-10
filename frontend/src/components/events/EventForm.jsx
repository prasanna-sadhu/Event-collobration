import React, { useState } from "react";
import { createEvent } from "../../api/events";
import { useNavigate } from "react-router-dom";

const CreateEvent = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    venue: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title || !formData.date || !formData.venue) {
      setError("Title, date, and venue are required");
      return;
    }

    try {
      await createEvent(formData);
      setSuccess("Event created successfully!");
      setTimeout(() => {
        navigate("/events");
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create event");
    }
  };

  return (
    <div className="form-container">
      <div className="form-card">
        <h2 className="form-title">🎉 Create New Event</h2>
        
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit} className="styled-form">
          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">📝</span> Event Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="form-input"
              placeholder="Enter event title"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">📅</span> Date *
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">📍</span> Venue *
            </label>
            <input
              type="text"
              name="venue"
              value={formData.venue}
              onChange={handleChange}
              className="form-input"
              placeholder="Enter event venue"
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
              placeholder="Enter event description"
              rows="5"
            />
          </div>

          <div className="form-actions">
            <button type="button" onClick={() => navigate(-1)} className="btn-cancel">
              Cancel
            </button>
            <button type="submit" className="btn-submit">
              Create Event 🚀
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEvent;
