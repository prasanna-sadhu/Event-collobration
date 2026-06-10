import React, { useEffect, useState, useContext } from "react";
import { getEventById } from "../../api/events";
import { registerForEvent } from "../../api/registrations";
import { useParams, Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

const EventDetails = () => {
  const { eventId } = useParams(); // Changed from 'id' to 'eventId' to match route
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Check authentication before fetching
  useEffect(() => {
    if (!user || !token) {
      console.log('❌ Not authenticated, redirecting to login');
      navigate('/login');
      return;
    }

    console.log('✅ User authenticated:', user.role);
    console.log('🔍 Fetching event details for ID:', eventId);

    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        console.log("=== EVENT DETAILS FETCH ===");
        console.log("Event ID from URL:", eventId);
        console.log("Full ID length:", eventId ? eventId.length : 0);

        if (!eventId) {
          setError("No event ID provided");
          setLoading(false);
          return;
        }

        const res = await getEventById(eventId);
        console.log("Event response:", res.data);

        if (res.data) {
          setEvent(res.data);
          console.log("✅ Event loaded successfully:", res.data.title);
        } else {
          setError("Event not found");
        }
      } catch (err) {
        console.error("❌ Error fetching event:", err);
        console.error("Error response:", err.response);
        console.error("Error status:", err.response?.status);
        console.error("Error data:", err.response?.data);

        if (err.response?.status === 404) {
          setError("Event not found");
        } else if (err.response?.status === 401 || err.response?.data?.message === "Invalid token") {
          setError("Your session has expired. Please login again.");
          // Clear invalid token
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          // Redirect to login after 2 seconds
          setTimeout(() => {
            window.location.href = "/login";
          }, 2000);
        } else {
          setError(err.response?.data?.message || "Failed to load event details. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [eventId, user, token, navigate]);

  if (!user || !token) {
    return (
      <div className="module-container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Redirecting to login...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="module-container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading event details...</p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="module-container">
        <div className="error-message-banner" style={{ padding: '30px', textAlign: 'center' }}>
          <h3 style={{ color: '#721c24', marginBottom: '15px' }}>❌ Error Loading Event</h3>
          <p style={{ color: '#721c24', marginBottom: '20px' }}>{error || "Event not found"}</p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button onClick={() => window.history.back()} className="btn-submit" style={{ backgroundColor: '#6c757d' }}>Go Back</button>
            <button onClick={() => navigate('/events')} className="btn-submit">View All Events</button>
          </div>
        </div>
      </div>
    );
  }

  const handleRegister = async () => {
    try {
      await registerForEvent(eventId);
      setMessage("Successfully registered for this event!");
    } catch (err) {
      setMessage(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="module-container">
      <div className="module-header">
        <h1>{event.title}</h1>
        {user?.role === "Admin" && (
          <Link to={`/events/${event._id}/tasks/new`} className="create-button">
            + Create Task
          </Link>
        )}
      </div>

      <div className="card event-details-card">
        <div className="event-info-grid">
          <div className="info-item">
            <span className="info-label">Date:</span>
            <span className="info-value">
              {event.date ? new Date(event.date).toLocaleDateString() : "No date set"}
            </span>
          </div>
          <div className="info-item">
            <span className="info-label">Venue:</span>
            <span className="info-value">{event.venue}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Created By:</span>
            <span className="info-value">{event.createdBy?.name || "Unknown"}</span>
          </div>
        </div>

        <div className="info-section">
          <h3>Description</h3>
          <p className="description-text">{event.description}</p>
        </div>

        {user?.role === "Participant" && (
          <button className="event-register-button" onClick={handleRegister}>
            Register for Event
          </button>
        )}

        {message && <p className="event-message">{message}</p>}

        <div className="event-actions">
          <Link to={`/events/${event._id}/tasks`} className="action-link">
            View Tasks
          </Link>
          <Link to={`/events/${event._id}/registrations`} className="action-link">
            View Registrations
          </Link>
          <Link to={`/events/${event._id}/announcements`} className="action-link">
            View Announcements
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;