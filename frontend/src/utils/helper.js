// src/utils/helpers.js

/**
 * Format a date to readable string
 * @param {string|Date} date
 * @returns {string} formatted date
 */
export const formatDate = (date) => {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleDateString() + " " + d.toLocaleTimeString();
};

/**
 * Capitalize first letter of a string
 * @param {string} str
 * @returns {string}
 */
export const capitalize = (str) => {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
};

/**
 * Check if user has a certain role
 * @param {object} user
 * @param {array} roles
 * @returns {boolean}
 */
export const hasRole = (user, roles = []) => {
  if (!user || roles.length === 0) return true;
  return roles.includes(user.role);
};

/**
 * Save token to localStorage
 */
export const saveToken = (token) => {
  localStorage.setItem("token", token);
};

/**
 * Get token from localStorage
 */
export const getToken = () => {
  return localStorage.getItem("token") || "";
};