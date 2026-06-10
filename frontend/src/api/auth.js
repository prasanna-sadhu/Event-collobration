import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/auth",
});

// Register a new user
export const registerUser = (userData) => API.post("/register", userData);

// Login user
export const loginUser = (credentials) => API.post("/login", credentials);

// Alias for backward compatibility
export const register = registerUser;
export const login = loginUser;