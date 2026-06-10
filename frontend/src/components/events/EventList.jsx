import React, { useEffect, useState, useContext } from "react";
import { getEvents, deleteEvent } from "../../api/events";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

const EventList = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await getEvents();
        // Filter out past events
        const now = new Date();
        const upcomingEvents = res.data.filter(event => new Date(event.date) >= now.setHours(0, 0, 0, 0));
        setEvents(upcomingEvents);
      } catch (err) {
        console.error("Error fetching events:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const handleDelete = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event? This will also delete all associated tasks.')) return;

    try {
      await deleteEvent(eventId);
      console.log('✅ Event deleted successfully');
      // Refresh the list
      setEvents(events.filter(e => e._id !== eventId));
    } catch (err) {
      console.error('❌ Error deleting event:', err);
      alert('Failed to delete event. You might not have permission.');
    }
  };

  const canEditDelete = user && user.role === 'Admin';

  if (loading) {
    return (
      <div className="module-container">
        <div className="loading">Loading events...</div>
      </div>
    );
  }

  return (
    <div className="module-container">
      <div className="module-header">
        <h1>📅 All Events</h1>
        {user?.role !== 'Participant' && (
          <Link to="/events/new" className="create-button">+ Create Event</Link>
        )}
      </div>

      <div className="grid grid-3">
        {events.length > 0 ? (
          events.map((event) => {
            console.log('📋 Event object:', event);
            console.log('Event _id:', event._id);

            return (
              <div key={event._id} className="card event-card">
                <div className="event-card-header">
                  <h3>{event.title}</h3>
                  <span className="event-date-badge">
                    {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                <p className="event-venue">📍 {event.venue}</p>
                <p className="event-description">{event.description}</p>
                <div className="event-card-footer">
                  <Link
                    to={`/events/${event._id}`}
                    className="view-event-btn"
                  >
                    View Details
                  </Link>
                  <Link to={`/events/${event._id}/tasks`} className="view-tasks-btn">Tasks</Link>
                  <Link to={`/events/${event._id}/registrations`} className="view-registrations-btn">Attendance</Link>
                </div>
                {canEditDelete && (
                  <div style={{ display: 'flex', gap: '8px', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #eee' }}>
                    <Link
                      to={`/events/${event._id}/edit`}
                      className="action-btn small edit"
                      style={{ flex: 1, textAlign: 'center' }}
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(event._id)}
                      className="action-btn small delete"
                      style={{ flex: 1, textAlign: 'center' }}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="no-data-message">
            <p>No events available. Click "Create Event" to add one!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventList;