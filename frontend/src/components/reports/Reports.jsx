import React, { useEffect, useState } from "react";
import axios from "axios";

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        // Fetch all data in parallel
        const [statsRes, eventsRes, tasksRes] = await Promise.all([
          axios.get("http://localhost:5000/api/dashboard", config),
          axios.get("http://localhost:5000/api/events", config),
          axios.get("http://localhost:5000/api/tasks", config),
        ]);

        setStats(statsRes.data);
        setEvents(eventsRes.data);
        setTasks(tasksRes.data);
        setError("");
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch reports");
        console.error("Error fetching reports:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const handleExportReport = () => {
    // Create a simple CSV export
    const csvContent = generateCSV();
    downloadCSV(csvContent, "event_report.csv");
  };

  const generateCSV = () => {
    let csv = "Event Title,Date,Venue,Tasks Count,Completion Rate\n";
    events.forEach(event => {
      const eventTasks = tasks.filter(t => t.event === event._id);
      const completedTasks = eventTasks.filter(t => t.status === "Completed").length;
      const completionRate = eventTasks.length > 0 
        ? ((completedTasks / eventTasks.length) * 100).toFixed(1) 
        : 0;
      csv += `"${event.title}",${event.date},"${event.venue}",${eventTasks.length},${completionRate}%\n`;
    });
    return csv;
  };

  const downloadCSV = (content, filename) => {
    const blob = new Blob([content], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="module-container">
        <div className="loading">Loading reports...</div>
      </div>
    );
  }

  return (
    <div className="module-container">
      <div className="module-header">
        <h1>📈 Reports & Analytics</h1>
        <p className="module-subtitle">Comprehensive insights into your event management system</p>
      </div>

      {error && <div className="error-message-banner">{error}</div>}

      {/* Summary Statistics */}
      <div className="dashboard-stats grid grid-3 mb-4">
        <div className="card stat-card">
          <div className="stat-icon">📊</div>
          <h3>Total Events</h3>
          <p className="stat-number">{stats?.totalEvents || 0}</p>
        </div>
        <div className="card stat-card">
          <div className="stat-icon">👥</div>
          <h3>Total Participants</h3>
          <p className="stat-number">{stats?.totalParticipants || 0}</p>
        </div>
        <div className="card stat-card">
          <div className="stat-icon">✅</div>
          <h3>Task Completion</h3>
          <p className="stat-number">{stats?.completionRate ? parseFloat(stats.completionRate).toFixed(1) : '0.0'}%</p>
        </div>
      </div>

      {/* Export Actions */}
      <div className="export-actions">
        <button onClick={handleExportReport} className="btn-submit">
          📥 Export Report to CSV
        </button>
      </div>

      {/* Event-wise Report Table */}
      <div className="reports-section">
        <h2>📋 Event-wise Performance</h2>
        <div className="reports-table">
          <table>
            <thead>
              <tr>
                <th>Event Title</th>
                <th>Date</th>
                <th>Venue</th>
                <th>Total Tasks</th>
                <th>Completed Tasks</th>
                <th>Pending Tasks</th>
                <th>Completion Rate</th>
              </tr>
            </thead>
            <tbody>
              {events.length > 0 ? (
                events.map((event) => {
                  const eventTasks = tasks.filter(t => t.event === event._id);
                  const completedTasks = eventTasks.filter(t => t.status === "Completed").length;
                  const pendingTasks = eventTasks.length - completedTasks;
                  const completionRate = eventTasks.length > 0 
                    ? ((completedTasks / eventTasks.length) * 100).toFixed(1) 
                    : 0;

                  return (
                    <tr key={event._id}>
                      <td>{event.title}</td>
                      <td>{new Date(event.date).toLocaleDateString()}</td>
                      <td>{event.venue}</td>
                      <td>{eventTasks.length}</td>
                      <td className="text-success">{completedTasks}</td>
                      <td className="text-warning">{pendingTasks}</td>
                      <td>
                        <div className="progress-bar">
                          <div 
                            className="progress-fill" 
                            style={{ width: `${completionRate}%` }}
                          ></div>
                          <span className="progress-text">{completionRate}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="no-data">No events found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Task Status Distribution */}
      <div className="reports-section">
        <h2>📊 Task Status Distribution</h2>
        <div className="status-distribution grid grid-4">
          <div className="card stat-card">
            <div className="stat-icon">📋</div>
            <h3>To Do</h3>
            <p className="stat-number">
              {tasks.filter(t => t.status === "To Do").length}
            </p>
          </div>
          <div className="card stat-card">
            <div className="stat-icon">🔄</div>
            <h3>In Progress</h3>
            <p className="stat-number">
              {tasks.filter(t => t.status === "In Progress").length}
            </p>
          </div>
          <div className="card stat-card">
            <div className="stat-icon">⏸️</div>
            <h3>On Hold</h3>
            <p className="stat-number">
              {tasks.filter(t => t.status === "On Hold").length}
            </p>
          </div>
          <div className="card stat-card">
            <div className="stat-icon">✅</div>
            <h3>Completed</h3>
            <p className="stat-number">
              {tasks.filter(t => t.status === "Completed").length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
