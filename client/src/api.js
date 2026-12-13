// HTTP client library for making backend API requests
import axios from "axios";

// Create a shared Axios instance using the environment API URL or local backend fallback
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000",
});

// Attach the saved JWT bearer token to outgoing requests when a user is logged in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Export the configured Axios instance for use across components and stores
export default api;