import React, { useEffect, useState, useContext } from "react";
import { getTasksByEvent } from "../../api/tasks";
import { useParams } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

const TaskDetails = () => {
  const { taskId, eventId } = useParams();
  const { user } = useContext(AuthContext);
  const [task, setTask] = useState(null);
  useEffect(() => {
    const fetchTask = async () => {
      try {
        const res = await getTasksByEvent(eventId);
        const t = res.data.find((task) => task._id === taskId);
        setTask(t || null);
      } catch (err) {
        console.error("Error fetching task:", err);
      }
    };

    fetchTask();
  }, [taskId, eventId]);

  if (!task) return <div className="container"><p>Loading task...</p></div>;

  return (
    <div className="task-details-container container">
      <div className="card task-details-card">
        <h2 className="task-title">{task.title}</h2>
        <div className="task-info-grid">
          <p><strong>Description:</strong> {task.description}</p>
          <p><strong>Deadline:</strong> {new Date(task.deadline).toLocaleDateString()}</p>
          <p><strong>Status:</strong> <span className={`status-badge ${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span></p>
          {task.assignedTo && <p><strong>Assigned to:</strong> {task.assignedTo.name}</p>}
        </div>
      </div>
    </div>
  );
};

export default TaskDetails;