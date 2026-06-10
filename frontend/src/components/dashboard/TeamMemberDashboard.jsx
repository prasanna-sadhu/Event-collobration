import React, { useEffect, useState, useContext } from "react";
import { getTasksByEvent } from "../../api/tasks";
import { getEvents } from "../../api/events";
import { AuthContext } from "../../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

const TeamMemberDashboard = () => {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAllTasks = async () => {
      try {
        // Fetch all events first to get tasks
        const eventsRes = await getEvents();
        const allTasks = [];

        for (const event of eventsRes.data) {
          try {
            const tasksRes = await getTasksByEvent(event._id);
            allTasks.push(...tasksRes.data);
          } catch (err) {
            // Event might not have tasks - silently continue
          }
        }

        // Filter tasks assigned to this user
        const myTasks = allTasks.filter(
          (task) => task.assignedTo && task.assignedTo._id === user.id
        );

        // Filter out past tasks (keep only upcoming deadlines and incomplete tasks)
        const now = new Date();
        const activeTasks = myTasks.filter(task => {
          // Keep if already completed
          if (task.status === 'Completed') return true;
          // Keep if deadline is in the future
          return task.deadline && new Date(task.deadline) >= now.setHours(0, 0, 0, 0);
        });

        setTasks(activeTasks);
        setStats({
          total: activeTasks.length,
          completed: activeTasks.filter(t => t.status === 'Completed').length,
          pending: activeTasks.filter(t => t.status !== 'Completed').length
        });
      } catch (err) {
        console.error("Error fetching tasks:", err);
        setTasks([]);
        setStats({ total: 0, completed: 0, pending: 0 });
      }
    };

    if (user && user.id) {
      fetchAllTasks();
    }
  }, [user]);

  return (
    <div className="dashboard-container container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">👨‍💻 Team Member Dashboard</h1>
      </div>



      <div className="dashboard-stats grid grid-3 mb-4">
        <div className="card stat-card">
          <div className="stat-icon">📋</div>
          <h3>Total Tasks</h3>
          <p className="stat-number">{stats.total}</p>
        </div>
        <div className="card stat-card">
          <div className="stat-icon">✅</div>
          <h3>Completed</h3>
          <p className="stat-number">{stats.completed}</p>
        </div>
        <div className="card stat-card">
          <div className="stat-icon">⏳</div>
          <h3>Pending</h3>
          <p className="stat-number">{stats.pending}</p>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2>🎯 My Assigned Tasks</h2>
        </div>
        <div className="grid grid-3">
          {tasks.length > 0 ? (
            tasks.map((task) => (
              <div key={task._id} className={`card task-card status-${task.status.toLowerCase().replace(' ', '-')}`}>
                <div className="task-status-badge">{task.status}</div>
                <h3>{task.title}</h3>
                <p className="task-description">{task.description}</p>
                <div className="task-meta">
                  <span className="task-deadline">📅 {new Date(task.deadline).toLocaleDateString()}</span>
                </div>
                <Link to={`/events/${task.event}/tasks/${task._id}`} className="view-task-btn">View Details</Link>
              </div>
            ))
          ) : (
            <div className="no-data-message">
              <p>🎉 No tasks assigned yet. Enjoy your free time!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeamMemberDashboard;