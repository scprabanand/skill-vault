import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import { Shield, AlertTriangle, CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function KanbanBoard({ userId }) {
  const queryClient = useQueryClient();
  const [selectedTask, setSelectedTask] = useState(null);
  const [proofUrl, setProofUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch user's goals
  const { data: user, isLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => api.getUser(userId),
    enabled: !!userId
  });

  // Verify task mutation
  const verifyMutation = useMutation({
    mutationFn: ({ goalId, taskId, proofUrl }) =>
      api.verifyTask(userId, goalId, taskId, proofUrl),
    onSuccess: () => {
      queryClient.invalidateQueries(['user', userId]);
      setSelectedTask(null);
      setProofUrl('');
      setIsSubmitting(false);
    },
    onError: () => {
      setIsSubmitting(false);
    }
  });

  const handleSubmitProof = async (e) => {
    e.preventDefault();
    if (!proofUrl || !selectedTask) return;

    setIsSubmitting(true);
    verifyMutation.mutate({
      goalId: selectedTask.goalId,
      taskId: selectedTask.taskId,
      proofUrl
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
      </div>
    );
  }

  const goals = user?.longTermGoals || [];

  // Group tasks by status
  const columns = {
    'Pending': [],
    'In Progress': [],
    'Auditing': [],
    'Verified': []
  };

  goals.forEach(goal => {
    goal.shortTermTasks?.forEach(task => {
      const col = columns[task.status] || columns['Pending'];
      col.push({ ...task, goalId: goal.goalId, goalTitle: goal.title });
    });
  });

  const getStatusColor = (status) => {
    switch(status) {
      case 'Pending': return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
      case 'In Progress': return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      case 'Auditing': return 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20';
      case 'Verified': return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
      default: return 'bg-gray-500/10 text-gray-600 border-gray-500/20';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Verified': return <CheckCircle className="w-4 h-4" />;
      case 'Auditing': return <Loader2 className="w-4 h-4 animate-spin" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(columns).map(([status, tasks]) => (
          <div key={status} className="flex flex-col">
            <div className="mb-3 flex items-center gap-2">
              <div className={`px-3 py-1.5 rounded-lg border font-medium text-sm ${getStatusColor(status)}`}>
                {status}
              </div>
              <span className="text-sm text-gray-500">{tasks.length}</span>
            </div>
            
            <div className="flex-1 space-y-3">
              {tasks.map(task => (
                <div
                  key={task.taskId}
                  className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium text-white text-sm">{task.title}</h4>
                    <div className={`p-1 rounded ${getStatusColor(task.status)}`}>
                      {getStatusIcon(task.status)}
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-400 mb-3 line-clamp-2">{task.description}</p>
                  
                  <div className="text-xs text-gray-500 mb-3">
                    Due: {new Date(task.deadline).toLocaleDateString()}
                  </div>

                  {task.status === 'Verified' && (
                    <div className="flex items-center gap-1 text-xs text-emerald-400 mb-2">
                      <Shield className="w-3 h-3" />
                      Tamper-evident
                    </div>
                  )}

                  {(task.status === 'Pending' || task.status === 'In Progress') && (
                    <button
                      onClick={() => setSelectedTask(task)}
                      className="w-full px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-gray-900 rounded text-sm font-medium transition-colors"
                    >
                      Submit Proof
                    </button>
                  )}
                </div>
              ))}

              {tasks.length === 0 && (
                <div className="bg-gray-800/50 border border-gray-700 border-dashed rounded-lg p-6 text-center text-gray-500 text-sm">
                  No tasks
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Submit Proof Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 border border-gray-700 rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-white mb-2">Submit Proof</h3>
            <p className="text-sm text-gray-400 mb-4">{selectedTask.title}</p>

            <form onSubmit={handleSubmitProof}>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Proof URL
              </label>
              <input
                type="url"
                value={proofUrl}
                onChange={(e) => setProofUrl(e.target.value)}
                placeholder="https://github.com/user/repo/commit/abc123"
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 mb-4"
                disabled={isSubmitting}
                required
              />

              <p className="text-xs text-gray-500 mb-4">
                Supported: GitHub commits, Coursera certificates, LeetCode profiles
              </p>

              {isSubmitting && (
                <div className="mb-4 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-lg flex items-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
                  <div>
                    <div className="text-sm font-medium text-indigo-400">AI is auditing your submission...</div>
                    <div className="text-xs text-gray-400">Scraping URL and extracting entities</div>
                  </div>
                </div>
              )}

              {verifyMutation.isError && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-400" />
                  <div className="text-sm text-red-400">
                    {verifyMutation.error?.response?.data?.detail?.message || 'Verification failed'}
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTask(null);
                    setProofUrl('');
                  }}
                  className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-gray-900 rounded-lg font-medium transition-colors disabled:opacity-50"
                  disabled={isSubmitting || !proofUrl}
                >
                  {isSubmitting ? 'Verifying...' : 'Verify'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
