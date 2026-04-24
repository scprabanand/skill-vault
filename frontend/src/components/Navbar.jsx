import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ShieldCheck, LogOut, User, Shield } from 'lucide-react'

export default function Navbar() {
  const { user, role, logout, switchRole } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleRoleSwitch = () => {
    const newRole = role === 'student' ? 'admin' : 'student'
    switchRole(newRole)
    navigate(newRole === 'admin' ? '/admin' : '/')
  }

  return (
    <nav className="border-b border-vault-border bg-vault-card/50 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-3.5">
        <div className="flex items-center justify-between">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-vault-primary/10 border border-vault-primary/25 flex items-center justify-center transition-all group-hover:bg-vault-primary/20">
              <ShieldCheck className="w-5 h-5 text-vault-primary" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display font-bold text-lg text-vault-text">Skill-Vault</span>
              <span className="font-display text-lg text-vault-primary">Orchestrator</span>
            </div>
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-4">
            
            {/* User info */}
            <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-vault-bg border border-vault-border">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                role === 'admin' 
                  ? 'bg-vault-warning/10 border border-vault-warning/25' 
                  : 'bg-vault-primary/10 border border-vault-primary/25'
              }`}>
                {role === 'admin' ? (
                  <Shield className="w-4 h-4 text-vault-warning" />
                ) : (
                  <User className="w-4 h-4 text-vault-primary" />
                )}
              </div>
              <div className="text-sm">
                <div className="font-semibold text-vault-text">{user?.name}</div>
                <div className="text-xs text-vault-muted capitalize">{role}</div>
              </div>
            </div>

            {/* Role switcher */}
            <button
              onClick={handleRoleSwitch}
              className="btn-secondary text-sm flex items-center gap-2"
            >
              {role === 'admin' ? (
                <>
                  <User className="w-4 h-4" />
                  Student View
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" />
                  Admin View
                </>
              )}
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="p-2.5 rounded-lg border border-vault-border text-vault-muted hover:text-vault-danger hover:border-vault-danger transition-all"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
