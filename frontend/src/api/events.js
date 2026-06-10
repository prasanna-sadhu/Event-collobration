import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/events",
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

// Get all events
export const getEvents = () => API.get("/");

// Get single event by ID
export const getEventById = (id) => API.get(`/${id}`);

// Create a new event
export const createEvent = (eventData) => API.post("/", eventData);

// Update an event
export const updateEvent = (id, eventData) => API.put(`/${id}`, eventData);

// Delete an event
export const deleteEvent = (id) => API.delete(`/${id}`);