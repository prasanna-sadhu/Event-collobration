import React, { useEffect, useState, useContext } from "react";
import { getStats } from "../../api/dashboard";
import { getEvents } from "../../api/events";
import { getAllAnnouncements } from "../../api/announcements";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

const AdminDashboard = () => {
  const { user, token } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalParticipants: 0,
    completionRate: 0,
  });
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!user || !token) {
      console.log('❌ No user/token found, redirecting to login');
      navigate('/login');
    } else if (user.role !== 'Admin') {
      console.log('❌ User is not Admin, redirecting');
      navigate('/');
    }
  }, [user, token, navigate]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        console.log('📊 Fetching dashboard stats...');
        const token = localStorage.getItem('token');
        console.log('Token:', token ? 'Present' : 'Missing');
        const res = await getStats();
        console.log('Stats response:', res.data);
        console.log('Total Events:', res.data.totalEvents);
        console.log('Total Participants:', res.data.totalParticipants);
        console.log('Completion Rate:', res.data.completionRate);
        setStats(res.data);
      } catch (err) {
        console.error("❌ Error fetching stats:", err);
        console.error('Response:', err.response);
        console.error('Status:', err.response?.status);
      }
    };

    const fetchEvents = async () => {
      try {
        console.log('📅 Fetching events...');
        const res = await getEvents();
        console.log('Events response:', res.data);
        console.log('Number of events:', res.data.length);
        // Filter out past events (keep only upcoming events)
        const now = new Date();
        const upcomingEvents = res.data.filter(event => new Date(event.date) >= now.setHours(0, 0, 0, 0));
        setEvents(upcomingEvents);
      } catch (err) {
        console.error("❌ Error fetching events:", err);
        console.error('Response:', err.response);
        console.error('Status:', err.response?.status);
        console.error('Data:', err.response?.data);
      }
    };

    const fetchAnnouncements = async () => {
      try {
        console.log('📢 Fetching announcements...');
        const res = await getAllAnnouncements();
        console.log('Announcements response:', res.data);
        console.log('Number of announcements:', res.data.length);

        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));

        const recentAnnouncements = res.data.filter(announcement => {
          // If linked to an event, keep only if event is today or in the future
          if (announcement.event && announcement.event.date) {
            return new Date(announcement.event.date) >= now.setHours(0, 0, 0, 0);
          }
          // If general, keep for 7 days
          return new Date(announcement.createdAt) >= sevenDaysAgo;
        });
        setAnnouncements(recentAnnouncements.slice(0, 3));
      } catch (err) {
        console.error("❌ Error fetching announcements:", err);
        console.error('Response:', err.response);
        console.error('Status:', err.response?.status);
        console.error('Data:', err.response?.data);
      }
    };

    console.log('\n=== ADMIN DASHBOARD LOADING ===');
    console.log('Current user:', JSON.parse(localStorage.getItem('user')));
    console.log('Token present:', !!localStorage.getItem('token'));
    console.log('============================\n');

    // Only fetch data if user is authenticated and is Admin
    if (!user || !token) {
      console.log('⏳ Waiting for authentication...');
      return;
    }

    if (user.role !== 'Admin') {
      console.log('❌ User is not an Admin. Current role:', user.role);
      return;
    }

    console.log('✅ User authenticated as:', user.role);

    fetchStats();
    fetchEvents();
    fetchAnnouncements();
  }, [user, token]);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Admin Dashboard</h1>
      </div>

      <div className="dashboard-stats grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '40px' }}>
        <div className="card stat-card">
          <h3>Total Events</h3>
          <p className="stat-number">{stats.totalEvents}</p>
        </div>
        <div className="card stat-card">
          <h3>Total Participants</h3>
          <p className="stat-number">{stats.totalParticipants}</p>
        </div>
        <div className="card stat-card">
          <h3>Task Completion</h3>
          <p className="stat-number">{stats.completionRate ? parseFloat(stats.completionRate).toFixed(1) : '0.0'}%</p>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2>Upcoming Events</h2>
          <Link to="/events" className="view-all-link">View All →</Link>
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
          {events.length > 0 ? (
            events.slice(0, 3).map((event) => (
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
                  <Link to={`/events/${event._id}`} className="view-event-btn">View Details</Link>
                  <Link to={`/events/${event._id}/tasks`} className="view-tasks-btn">Tasks</Link>
                  <Link to={`/events/${event._id}/registrations`} className="view-registrations-btn">Attendance</Link>
                </div>
              </div>
            ))
          ) : (
            <div className="no-data-message">
              <p>No events yet. Click "Create Event" to get started!</p>
            </div>
          )}
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2>Latest Announcements</h2>
          <Link to="/announcements" className="view-all-link">View All →</Link>
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
          {announcements.length > 0 ? (
            announcements.map((announcement) => (
              <div key={announcement._id} className="card announcement-card" style={{ height: '100%' }}>
                <div className="announcement-header">
                  <h3>{announcement.event?.title || 'General Announcement'}</h3>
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
                  <span className="announcement-event">
                    📢 {announcement.createdBy?.name || 'Admin'}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="no-data-message">
              <p>No announcements yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;