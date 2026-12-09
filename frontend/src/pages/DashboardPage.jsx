import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { taskService } from '../services/api';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import { formatDate } from '../utils/formatters';

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      try {
        const res = await taskService.list({ limit: 50 });
        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : res.data?.tasks || [];
        setTasks(list);
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load dashboard data.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const totalCount = tasks.length;
  const pendingCount = tasks.filter((t) => t.status === 'Pending').length;
  const inProgressCount = tasks.filter((t) => t.status === 'In Progress').length;
  const completedCount = tasks.filter((t) => t.status === 'Completed').length;

  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
    .slice(0, 6);

  const stats = [
    { label: 'Total Tasks', value: totalCount },
    { label: 'Pending', value: pendingCount },
    { label: 'In Progress', value: inProgressCount },
    { label: 'Completed', value: completedCount },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            {isAdmin ? 'Workspace Dashboard' : 'My Dashboard'}
          </h1>
          <p className="text-sm text-slate-500">
            Welcome back, {user?.name || 'User'}.{' '}
            {isAdmin
              ? 'Showing workspace-level task statistics.'
              : 'Showing tasks assigned or accessible to you.'}
          </p>
        </div>

        <Link
          to="/tasks/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-md hover:bg-slate-800 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </Link>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="bg-white border border-slate-200 rounded-lg p-4"
          >
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              {item.label}
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {loading ? '—' : item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Tasks */}
      <div className="bg-white border border-slate-200 rounded-lg">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Recent Tasks</h2>
          <Link to="/tasks" className="text-xs font-medium text-slate-600 hover:text-slate-900">
            View all
          </Link>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-500">Loading tasks...</div>
        ) : recentTasks.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="No tasks yet"
              description="Create a task to start collaborating with your team."
              action={
                <Link
                  to="/tasks/new"
                  className="inline-flex items-center px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-md hover:bg-slate-800"
                >
                  Create Task
                </Link>
              }
            />
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {recentTasks.map((task) => (
              <Link
                key={task._id}
                to={`/tasks/${task._id}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 hover:bg-slate-50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{task.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Due {formatDate(task.dueDate)}
                    {task.assignedTo?.name ? ` • Assigned to ${task.assignedTo.name}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <PriorityBadge priority={task.priority} />
                  <StatusBadge status={task.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
