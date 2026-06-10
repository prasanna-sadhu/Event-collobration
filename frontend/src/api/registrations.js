import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/registrations",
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

// Register current user for an event
export const registerForEvent = (eventId) => API.post(`/${eventId}`);

// Mark attendance for a participant (Admin/Participant)
export const markAttendance = (registrationId) =>
  API.put(`/attendance/${registrationId}`);

// Get participant list for an event (Admin)
export const getParticipants = (eventId) => API.get(`/${eventId}`);

// Get my registrations (Participant)
export const getMyRegistrations = () => API.get("/my-registrations");