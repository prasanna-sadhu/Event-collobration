import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../../context/AuthContext";

const AnnouncementList = () => {
  const { user } = useContext(AuthContext);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState("");
  const [message, setMessage] = useState("");
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        const eventsRes = await axios.get("http://localhost:5000/api/events", config);
        setEvents(eventsRes.data);

        const allAnnouncements = [];

        for (const event of eventsRes.data) {
          try {
            const annRes = await axios.get(`http://localhost:5000/api/announcements/${event._id}`, config);
            annRes.data.forEach(announcement => {
              allAnnouncements.push({
                ...announcement,
                eventTitle: event.title,
                eventDate: event.date,
              });
            });
          } catch (err) {
            // Continue if event has no announcements
          }
        }

        // Filter out announcements from past events
        const now = new Date();
        const activeAnnouncements = allAnnouncements.filter(announcement => {
          // Keep if event date is in the future or if it's a general announcement
          return !announcement.eventDate || new Date(announcement.eventDate) >= now.setHours(0, 0, 0, 0);
        });

        setAnnouncements(activeAnnouncements);
        if (eventsRes.data.length > 0) {
          setSelectedEvent(eventsRes.data[0]._id);
        }
      } catch (err) {
        console.error("Error fetching announcements:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnnouncements();
  }, []);

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();

    if (!selectedEvent) {
      setError("Please select an event");
      return;
    }

    if (!message.trim()) {
      setError("Announcement message is required");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      };

      await axios.post(`http://localhost:5000/api/announcements/${selectedEvent}`,
        { message }, config);

      setSuccess("Announcement posted successfully!");
      setMessage("");
      setTimeout(() => setSuccess(""), 3000);

      // Refresh announcements
      const eventsRes = await axios.get("http://localhost:5000/api/events", config);
      const allAnnouncements = [];
      for (const event of eventsRes.data) {
        try {
          const annRes = await axios.get(`http://localhost:5000/api/announcements/${event._id}`, config);
          annRes.data.forEach(announcement => {
            allAnnouncements.push({
              ...announcement,
              eventTitle: event.title,
            });
          });
        } catch (err) { }
      }
      setAnnouncements(allAnnouncements);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post announcement");
      setTimeout(() => setError(""), 3000);
    }
  };

  return (
    <div className="module-container">
      <div className="module-header">
        <h1>📢 All Announcements</h1>
        {user?.role !== 'Participant' && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="create-button"
          >
            {showCreateForm ? '📋 View All' : '+ New Announcement'}
          </button>
        )}
      </div>

      {/* Create Announcement Form */}
      {showCreateForm && user?.role !== 'Participant' && (
        <div className="create-announcement-form">
          <h2>➕ Create Announcement</h2>
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <form onSubmit={handleCreateAnnouncement} className="styled-form">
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
                rows="4"
                required
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-submit">
                Post Announcement 📣
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="loading">Loading announcements...</div>
      ) : (
        <div className="announcements-grid">
          {announcements.length > 0 ? (
            announcements.map((announcement) => (
              <div key={announcement._id} className="card announcement-card">
                <div className="announcement-header">
                  <h3>{announcement.eventTitle || 'Event Announcement'}</h3>
                  <span className="announcement-date">
                    {new Date(announcement.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                <p className="announcement-message">{announcement.message}</p>
                <div className="announcement-footer">
                  <span className="announcement-event">📅 {announcement.eventTitle}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="no-data-message">
              <p>No announcements yet. Click "+ New Announcement" to add one!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AnnouncementList;