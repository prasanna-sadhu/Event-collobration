import React, { useState, useEffect } from "react";
import { createAnnouncement } from "../../api/announcements";
import { useNavigate } from "react-router-dom";

const AnnouncementForm = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const axios = require("axios");
        const token = localStorage.getItem("token");
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };
        const res = await axios.get("http://localhost:5000/api/events", config);
        setEvents(res.data);
        if (res.data.length > 0) {
          setSelectedEvent(res.data[0]._id);
        }
      } catch (err) {
        console.error("Error fetching events:", err);
      }
    };

    fetchEvents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedEvent) {
      setError("Please select an event");
      return;
    }
    
    if (!message.trim()) {
      setError("Announcement message is required");
      return;
    }

    setLoading(true);
    try {
      await createAnnouncement(selectedEvent, { message });
      setSuccess("Announcement posted successfully!");
      setTimeout(() => {
        navigate("/announcements");
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post announcement");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-card small">
        <h2 className="form-title">📢 Create Announcement</h2>
        
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit} className="styled-form">
          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">📅</span> Select Event *
            </label>
            <select
              value={selectedEvent}
              onChange={(e) => setSelectedEvent(e.target.value)}
              className="form-select"
              required
            >
              {events.map((event) => (
                <option key={event._id} value={event._id}>
                  {event.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">💬</span> Message *
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="form-textarea"
              placeholder="Write your announcement here..."
              rows="6"
              required
            />
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => navigate("/announcements")} 
              className="btn-cancel"
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Posting...' : 'Post Announcement 📣'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AnnouncementForm;
