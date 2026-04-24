import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { Shield, AlertTriangle, CheckCircle, Database, Loader2 } from 'lucide-react';

export default function AdminDashboard() {
  const { data: integrity, isLoading: integrityLoading } = useQuery({
    queryKey: ['integrity'],
    queryFn: () => api.auditIntegrity(),
    refetchInterval: 30000 // Refresh every 30s
  });

  const { data: logs, isLoading: logsLoading } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: () => api.getAuditLogs(),
    refetchInterval: 10000
  });

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Admin Console</h1>
        <p className="text-gray-400">System integrity monitoring and audit logs</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <Database className="w-5 h-5 text-cyan-500" />
            <div className="text-sm text-gray-400">Total Tasks</div>
          </div>
          <div className="text-2xl font-bold text-white">
            {integrityLoading ? '...' : integrity?.total_tasks || 0}
          </div>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-5 h-5 text-emerald-500" />
            <div className="text-sm text-gray-400">Verified</div>
          </div>
          <div className="text-2xl font-bold text-white">
            {integrityLoading ? '...' : integrity?.verified_count || 0}
          </div>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-5 h-5 text-emerald-500" />
            <div className="text-sm text-gray-400">Integrity OK</div>
          </div>
          <div className="text-2xl font-bold text-white">
            {integrityLoading ? '...' : (integrity?.verified_count || 0) - (integrity?.tampered_count || 0)}
          </div>
        </div>

        <div className="bg-gray-800 border border-red-500/30 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <div className="text-sm text-gray-400">Tampered</div>
          </div>
          <div className="text-2xl font-bold text-red-400">
            {integrityLoading ? '...' : integrity?.tampered_count || 0}
          </div>
        </div>
      </div>

      {/* Integrity Audit Table */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">Integrity Audit</h2>
          <p className="text-sm text-gray-400 mt-1">SHA-256 hash verification for all verified tasks</p>
        </div>
        
        <div className="overflow-x-auto">
          {integrityLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-900">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Student</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Task</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Hash Match</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Verified At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {integrity?.results?.map((result, idx) => (
                  <tr
                    key={idx}
                    className={result.status === 'tampered' ? 'bg-red-500/5 border-l-4 border-l-red-500' : ''}
                  >
                    <td className="px-6 py-4 text-sm text-gray-300">{result.student}</td>
                    <td className="px-6 py-4 text-sm text-white">{result.taskTitle || result.taskId}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                        result.status === 'ok'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}>
                        {result.status === 'ok' ? <CheckCircle className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                        {result.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {result.status === 'ok' ? (
                        <span className="text-xs text-emerald-400">✓ Valid</span>
                      ) : (
                        <span className="text-xs text-red-400">✗ Mismatch</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {result.verifiedAt ? new Date(result.verifiedAt).toLocaleString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Audit Logs */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">NLP Audit Logs</h2>
          <p className="text-sm text-gray-400 mt-1">Raw scraped text and extracted entities</p>
        </div>
        
        <div className="divide-y divide-gray-700 max-h-96 overflow-y-auto">
          {logsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
            </div>
          ) : logs?.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-500">No audit logs yet</div>
          ) : (
            logs?.map((log, idx) => (
              <div key={idx} className="px-6 py-4 hover:bg-gray-700/50">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="font-medium text-white">{log.studentName}</div>
                    <div className="text-sm text-gray-400">{log.taskTitle}</div>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                    log.is_valid
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-red-500/10 text-red-400'
                  }`}>
                    {log.is_valid ? 'PASS' : 'FAIL'}
                  </div>
                </div>

                <div className="mb-2">
                  <div className="text-xs text-gray-500 mb-1">Reason:</div>
                  <div className="text-sm text-gray-300">{log.reason}</div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-2">
                  <div>
                    <div className="text-xs text-gray-500">Extracted Name</div>
                    <div className="text-sm text-white">{log.extracted_entities?.studentName || '—'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Extracted Title</div>
                    <div className="text-sm text-white">{log.extracted_entities?.taskTitle || '—'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Completion Date</div>
                    <div className="text-sm text-white">{log.extracted_entities?.completionDate || '—'}</div>
                  </div>
                </div>

                <details className="mt-2">
                  <summary className="text-xs text-cyan-400 cursor-pointer hover:text-cyan-300">
                    View raw scraped text
                  </summary>
                  <div className="mt-2 p-3 bg-gray-900 rounded text-xs text-gray-400 font-mono max-h-32 overflow-y-auto">
                    {log.raw_text || 'No text captured'}
                  </div>
                </details>

                <div className="text-xs text-gray-500 mt-2">
                  {new Date(log.timestamp).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
