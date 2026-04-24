import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext'
import { createUser, getUserByEmail } from '../api/client'
import { ShieldCheck, Mail, User, ArrowRight } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [isNewUser, setIsNewUser] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const loginMutation = useMutation({
    mutationFn: async () => {
      try {
        // Try to find existing user
        const user = await getUserByEmail(email)
        return user
      } catch (error) {
        // User doesn't exist, create new one
        if (error.response?.status === 404 && name) {
          const newUser = await createUser({ name, email })
          return newUser
        }
        throw error
      }
    },
    onSuccess: (userData) => {
      login(userData, 'student')
      navigate('/')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email) return
    if (isNewUser && !name) return
    loginMutation.mutate()
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-vault-bg via-vault-bg to-vault-card p-6">
      
      {/* Grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,194,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,194,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px] pointer-events-none" />

      <div className="relative w-full max-w-md">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-vault-primary/10 border border-vault-primary/25 mb-4">
            <ShieldCheck className="w-8 h-8 text-vault-primary" />
          </div>
          <h1 className="font-display text-3xl font-bold text-vault-text mb-2">
            Skill-Vault Orchestrator
          </h1>
          <p className="text-vault-muted">
            AI-driven career goal tracking with NLP verification
          </p>
        </div>

        {/* Login card */}
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {isNewUser && (
              <div>
                <label className="block text-sm font-semibold text-vault-text mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-vault-muted" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="input-field pl-11"
                    required={isNewUser}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-vault-text mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-vault-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="input-field pl-11"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loginMutation.isPending ? (
                <div className="w-5 h-5 border-2 border-vault-bg border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {isNewUser ? 'Create Account' : 'Sign In'}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsNewUser(!isNewUser)}
              className="w-full text-sm text-vault-muted hover:text-vault-primary transition-colors"
            >
              {isNewUser ? 'Already have an account? Sign in' : "New user? Create account"}
            </button>
          </form>

          {loginMutation.isError && (
            <div className="mt-4 p-3 rounded-lg bg-vault-danger/10 border border-vault-danger/25 text-sm text-vault-danger">
              {loginMutation.error.response?.data?.detail || 'Login failed. Please try again.'}
            </div>
          )}
        </div>

        {/* Demo note */}
        <div className="mt-6 p-4 rounded-lg bg-vault-secondary/5 border border-vault-secondary/20 text-center">
          <p className="text-sm text-vault-muted">
            <strong className="text-vault-text">Demo Mode:</strong> Use any email to login. 
            After login, use the role switcher to toggle between Student and Admin views.
          </p>
        </div>

      </div>
    </div>
  )
}
