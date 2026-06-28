// src/api/axios.js
// This sets up Axios, the tool we use to talk to the backend.
// We create one "api" object that already knows the backend address,
// and automatically adds the login token to every request.

import axios from "axios";

// Create an axios instance with the backend base URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Before each request, attach the saved token (if the user is logged in)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token:v1");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
