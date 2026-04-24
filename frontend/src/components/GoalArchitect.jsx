import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addGoal, generateRoadmap } from '../api/client'
import { Sparkles, ArrowRight, Loader2 } from 'lucide-react'

export default function GoalArchitect({ userId }) {
  const [goalInput, setGoalInput] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const queryClient = useQueryClient()

  const addGoalMutation = useMutation({
    mutationFn: async (title) => {
      // Step 1: Add goal
      const goal = await addGoal(userId, { title })
      return goal
    },
    onSuccess: async (goal) => {
      // Step 2: Generate roadmap
      setIsGenerating(true)
      try {
        await generateRoadmap(userId, goal.goalId)
        queryClient.invalidateQueries(['goals', userId])
        setGoalInput('')
      } catch (error) {
        console.error('Roadmap generation failed:', error)
      } finally {
        setIsGenerating(false)
      }
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!goalInput.trim()) return
    addGoalMutation.mutate(goalInput)
  }

  return (
    <div className="card bg-gradient-to-br from-vault-card to-vault-bg border-vault-primary/20">
      
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-vault-primary/10 border border-vault-primary/25 flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-vault-primary" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-vault-text">Goal Architect</h2>
          <p className="text-sm text-vault-muted">AI will generate a roadmap of 5-7 tasks</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <textarea
            value={goalInput}
            onChange={(e) => setGoalInput(e.target.value)}
            placeholder="e.g., Become a Machine Learning Engineer, Master Blockchain Security, Build a SaaS Product..."
            className="input-field resize-none h-24"
            disabled={addGoalMutation.isPending || isGenerating}
          />
        </div>

        <button
          type="submit"
          disabled={!goalInput.trim() || addGoalMutation.isPending || isGenerating}
          className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {addGoalMutation.isPending || isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              {isGenerating ? 'AI is generating tasks...' : 'Adding goal...'}
            </>
          ) : (
            <>
              Generate Roadmap
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </form>

      {addGoalMutation.isError && (
        <div className="mt-4 p-3 rounded-lg bg-vault-danger/10 border border-vault-danger/25 text-sm text-vault-danger">
          Failed to add goal. Please try again.
        </div>
      )}

    </div>
  )
}
