import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/announcements",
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

// Get announcements for an event
export const getAnnouncements = (eventId) => API.get(`/${eventId}`);

// Get all announcements (for dashboard)
export const getAllAnnouncements = () => API.get("/all");

// Create a new announcement (Admin)
export const createAnnouncement = (eventId, message) =>
  API.post(`/${eventId}`, { message });