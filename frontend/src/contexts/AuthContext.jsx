import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState('student') // 'student' or 'admin'

  // Load from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('skillvault_user')
    const savedRole = localStorage.getItem('skillvault_role')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
      setRole(savedRole || 'student')
    }
  }, [])

  const login = (userData, userRole = 'student') => {
    setUser(userData)
    setRole(userRole)
    localStorage.setItem('skillvault_user', JSON.stringify(userData))
    localStorage.setItem('skillvault_role', userRole)
  }

  const logout = () => {
    setUser(null)
    setRole('student')
    localStorage.removeItem('skillvault_user')
    localStorage.removeItem('skillvault_role')
  }

  const switchRole = (newRole) => {
    setRole(newRole)
    localStorage.setItem('skillvault_role', newRole)
  }

  return (
    <AuthContext.Provider value={{ user, role, login, logout, switchRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
