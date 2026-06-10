import React, { useEffect, useState, useContext } from "react";
import { getMyRegistrations, markAttendance } from "../../api/registrations";
import { AuthContext } from "../../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

const ParticipantDashboard = () => {
  const { user } = useContext(AuthContext);
  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState({ total: 0, attended: 0, upcoming: 0 });
  const navigate = useNavigate();

  const handleMarkAttendance = async (regId) => {
    try {
      await markAttendance(regId);
      // Update local state
      setRegistrations(prev => prev.map(reg =>
        reg._id === regId ? { ...reg, attended: true } : reg
      ));
      // Update stats
      setStats(prev => ({
        ...prev,
        attended: prev.attended + 1,
        upcoming: prev.upcoming - 1
      }));
    } catch (err) {
      console.error("Error marking attendance:", err);
      alert("Failed to mark attendance. Please try again.");
    }
  };

  useEffect(() => {
    const fetchRegistrations = async () => {
      try {
        const res = await getMyRegistrations();
        console.log("Dashboard - Raw registrations:", res.data);
        const allRegs = res.data;

        // Filter out registrations where event might be null (though backend should handle this)
        const validRegs = allRegs.filter(r => r.event);
        console.log("Dashboard - Valid registrations (with event):", validRegs.length);

        // Filter out past events (keep only upcoming and attended)
        const now = new Date();
        const activeRegs = validRegs.filter(reg => {
          // Keep if already attended
          if (reg.attended) return true;
          // Keep if event date is today or in the future
          const eventDate = new Date(reg.event.date);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          return eventDate >= today;
        });

        console.log("Dashboard - Active registrations:", activeRegs.length);
        setRegistrations(activeRegs);

        setStats({
          total: activeRegs.length,
          attended: activeRegs.filter(r => r.attended).length,
          upcoming: activeRegs.filter(r => !r.attended).length
        });
      } catch (err) {
        console.error("Dashboard - Error fetching registrations:", err);
        setRegistrations([]);
        setStats({ total: 0, attended: 0, upcoming: 0 });
      }
    };

    if (user && user.id) {
      fetchRegistrations();
    }
  }, [user]);

  return (
    <div className="dashboard-container container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">👥 Participant Dashboard</h1>

      </div>

      <div className="dashboard-stats grid grid-3 mb-4">
        <div className="card stat-card">
          <div className="stat-icon">🎫</div>
          <h3>Registered Events</h3>
          <p className="stat-number">{stats.total}</p>
        </div>
        <div className="card stat-card">
          <div className="stat-icon">✅</div>
          <h3>Attended</h3>
          <p className="stat-number">{stats.attended}</p>
        </div>
        <div className="card stat-card">
          <div className="stat-icon">📅</div>
          <h3>Upcoming</h3>
          <p className="stat-number">{stats.upcoming}</p>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2>🎯 My Events</h2>
        </div>
        <div className="grid grid-3">
          {registrations.length > 0 ? (
            registrations.map((reg) => (
              <div key={reg._id} className={`card event-card ${reg.attended ? 'attended' : 'upcoming'}`}>
                <div className="event-card-header">
                  <h3>{reg.event.title}</h3>
                  {reg.attended && <span className="attended-badge">✓ Attended</span>}
                </div>
                <p className="event-date">📅 {new Date(reg.event.date).toLocaleDateString()}</p>
                <p className="event-venue">📍 {reg.event.venue}</p>
                <p className="event-description">{reg.event.description}</p>
                <div className="event-card-actions" style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <Link to={`/events/${reg.event._id}`} className="view-event-btn" style={{ flex: 1 }}>View Details</Link>
                  {!reg.attended && (
                    <button
                      onClick={() => handleMarkAttendance(reg._id)}
                      className="attendance-button"
                      style={{ flex: 1, padding: '7px 10px', fontSize: '0.75rem' }}
                    >
                      Mark Attendance
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="no-data-message">
              <p>You haven't registered for any events yet.</p>
              <Link to="/events" className="browse-events-btn">Browse Available Events</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ParticipantDashboard;