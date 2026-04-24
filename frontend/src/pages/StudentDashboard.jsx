import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext'
import { getAllGoals, addGoal, generateRoadmap } from '../api/client'
import GoalArchitect from '../components/GoalArchitect'
import KanbanBoard from '../components/KanbanBoard'
import { Target, Loader2 } from 'lucide-react'

export default function StudentDashboard() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  // Fetch all goals
  const { data: goalsData, isLoading } = useQuery({
    queryKey: ['goals', user?.userId],
    queryFn: () => getAllGoals(user.userId),
    enabled: !!user?.userId,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-70px)]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-vault-primary animate-spin mx-auto mb-3" />
          <div className="text-vault-muted">Loading your roadmap...</div>
        </div>
      </div>
    )
  }

  const goals = goalsData?.goals || []

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Target className="w-7 h-7 text-vault-primary" />
          <h1 className="font-display text-3xl font-bold text-vault-text">
            Your Career Roadmap
          </h1>
        </div>
        <p className="text-vault-muted">
          Set your goals, let AI generate tasks, and track your progress.
        </p>
      </div>

      {/* Goal Architect */}
      <GoalArchitect userId={user.userId} />

      {/* Goals list */}
      {goals.length === 0 ? (
        <div className="card text-center py-12 mt-8">
          <Target className="w-12 h-12 text-vault-muted mx-auto mb-4 opacity-50" />
          <h3 className="font-display text-lg font-semibold text-vault-text mb-2">
            No goals yet
          </h3>
          <p className="text-vault-muted text-sm">
            Enter your first career goal above to get started!
          </p>
        </div>
      ) : (
        <div className="space-y-8 mt-8">
          {goals.map((goal) => (
            <KanbanBoard key={goal.goalId} goal={goal} userId={user.userId} />
          ))}
        </div>
      )}

    </div>
  )
}
