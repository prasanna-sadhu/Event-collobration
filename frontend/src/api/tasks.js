import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/tasks",
});

// Add token interceptor
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Get tasks for a specific event
export const getTasksByEvent = (eventId) => API.get(`/${eventId}`);

// Get single task by ID
export const getTaskById = (taskId) => API.get(`/id/${taskId}`);

// Create a new task
export const createTask = (taskData) => API.post("/", taskData);

// Update task status
export const updateTaskStatus = (taskId, statusData) =>
  API.put(`/${taskId}/status`, statusData);

// Update a task
export const updateTask = (taskId, taskData) =>
  API.put(`/${taskId}`, taskData);

// Delete a task
export const deleteTask = (taskId) =>
  API.delete(`/${taskId}`);