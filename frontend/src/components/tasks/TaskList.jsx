import React, { useEffect, useState, useContext } from "react";
import { getTasksByEvent, deleteTask } from "../../api/tasks";
import { getEvents } from "../../api/events";
import { useParams, Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

const TaskList = () => {
  const { eventId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEventSpecific, setIsEventSpecific] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // If eventId exists, we're in event-specific mode
        if (eventId) {
          setIsEventSpecific(true);
          const tasksRes = await getTasksByEvent(eventId);
          // Filter out past tasks
          const now = new Date();
          const activeTasks = tasksRes.data.filter(task => {
            // Keep if already completed
            if (task.status === 'Completed') return true;
            // Keep if deadline is in the future
            return task.deadline && new Date(task.deadline) >= now.setHours(0, 0, 0, 0);
          });
          setTasks(activeTasks);
        } else {
          // Global tasks view - fetch all events and their tasks
          const eventsRes = await getEvents();
          setEvents(eventsRes.data);

          const allTasks = [];
          for (const event of eventsRes.data) {
            try {
              const tasksRes = await getTasksByEvent(event._id);
              allTasks.push(...tasksRes.data);
            } catch (err) {
              // Continue if event has no tasks
            }
          }
          // Filter out past tasks
          const now = new Date();
          const activeTasks = allTasks.filter(task => {
            // Keep if already completed
            if (task.status === 'Completed') return true;
            // Keep if deadline is in the future
            return task.deadline && new Date(task.deadline) >= now.setHours(0, 0, 0, 0);
          });
          setTasks(activeTasks);
        }
      } catch (err) {
        console.error("Error fetching tasks:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [eventId]);

  const handleDelete = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await deleteTask(taskId);
      console.log('✅ Task deleted successfully');
      // Refresh the list
      setTasks(tasks.filter(t => t._id !== taskId));
    } catch (err) {
      console.error('❌ Error deleting task:', err);
      alert('Failed to delete task. You might not have permission.');
    }
  };

  const canEditDelete = user && user.role === 'Admin';

  return (
    <div className="module-container">
      <div className="module-header">
        <h1>{isEventSpecific ? 'Event Tasks' : 'All Tasks'}</h1>
        {isEventSpecific ? (
          <Link to={`/events/${eventId}/tasks/new`} className="create-button">+ Create Task</Link>
        ) : (
          <Link to="/tasks/new" className="create-button">+ Create Task</Link>
        )}
      </div>

      {loading ? (
        <div className="loading">Loading tasks...</div>
      ) : (
        <div className="grid grid-3">
          {tasks.length > 0 ? (
            tasks.map((task) => (
              <div key={task._id} className={`card task-card status-${task.status.toLowerCase().replace(' ', '-')}`}>
                <div className="task-status-badge">{task.status}</div>
                <h3>{task.title}</h3>
                <p className="task-description">{task.description}</p>
                <div className="task-meta">
                  <span className="task-deadline">📅 {new Date(task.deadline).toLocaleDateString()}</span>
                  {task.assignedTo && <span className="task-assigned">👤 {task.assignedTo.name}</span>}
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                  <Link to={`/events/${eventId || task.event}/tasks/${task._id}`} className="view-task-btn" style={{ flex: 1, textAlign: 'center' }}>View</Link>
                  {canEditDelete && (
                    <>
                      <Link
                        to={`/events/${eventId || task.event}/tasks/${task._id}/edit`}
                        className="action-btn small edit"
                        style={{ flex: 1, textAlign: 'center' }}
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(task._id)}
                        className="action-btn small delete"
                        style={{ flex: 1, textAlign: 'center' }}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="no-data-message">
              <p>No tasks available. Create a task to get started!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskList;