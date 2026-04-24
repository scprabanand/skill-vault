// API client configuration
import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for auth (if needed later)
api.interceptors.request.use((config) => {
  // TODO: Add JWT token if implementing real auth
  return config
})

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

// ── User endpoints ─────────────────────────────────────────────────────────

export const createUser = async (data) => {
  const response = await api.post('/users', data)
  return response.data
}

export const getUser = async (userId) => {
  const response = await api.get(`/users/${userId}`)
  return response.data
}

export const getUserByEmail = async (email) => {
  const response = await api.get(`/users/email/${email}`)
  return response.data
}

// ── Goal endpoints ─────────────────────────────────────────────────────────

export const addGoal = async (userId, data) => {
  const response = await api.post(`/users/${userId}/goals`, data)
  return response.data
}

export const getAllGoals = async (userId) => {
  const response = await api.get(`/users/${userId}/goals`)
  return response.data
}

export const generateRoadmap = async (userId, goalId) => {
  const response = await api.post(`/users/${userId}/goals/${goalId}/generate-roadmap`)
  return response.data
}

// ── Task endpoints ─────────────────────────────────────────────────────────

export const addTask = async (userId, goalId, data) => {
  const response = await api.post(`/users/${userId}/goals/${goalId}/tasks`, data)
  return response.data
}

export const verifyTask = async (userId, goalId, taskId, data) => {
  const response = await api.put(`/users/${userId}/goals/${goalId}/tasks/${taskId}/verify`, data)
  return response.data
}

export const updateTaskStatus = async (userId, goalId, taskId, newStatus) => {
  const response = await api.patch(`/users/${userId}/goals/${goalId}/tasks/${taskId}/status`, null, {
    params: { new_status: newStatus }
  })
  return response.data
}

// ── Admin endpoints ────────────────────────────────────────────────────────

export const auditIntegrityByUser = async (userId) => {
  const response = await api.get(`/admin/audit-integrity/${userId}`)
  return response.data
}

export const auditIntegrityAll = async () => {
  const response = await api.get(`/admin/audit-integrity`)
  return response.data
}

export const getAuditLogs = async (limit = 50) => {
  const response = await api.get(`/admin/audit-logs`, {
    params: { limit }
  })
  return response.data
}
