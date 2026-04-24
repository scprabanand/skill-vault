// frontend/src/config.js
// API configuration for development and production

export const API_URL = import.meta.env.PROD 
  ? 'https://skillvault-backend.onrender.com'  // REPLACE with YOUR Render URL after deployment
  : 'http://localhost:8000';

export const API_CONFIG = {
  baseURL: API_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  }
};

// Example usage in your API calls:
// import { API_URL } from './config';
// 
// fetch(`${API_URL}/users`, {
//   method: 'POST',
//   headers: { 'Content-Type': 'application/json' },
//   body: JSON.stringify(userData)
// })
