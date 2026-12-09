import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Sparkles, Paperclip, Pencil, Trash2 } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { aiService, taskService } from '../services/api';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import { STATUSES, formatDate } from '../utils/formatters';

export default function TaskDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState('');
  const [summarizing, setSummarizing] = useState(false);

  useEffect(() => {
    let active = true;
    taskService
      .getOne(id)
      .then((res) => {
        if (!active) return;
        const loaded = res.data?.task || res.data;
        setTask(loaded);
        if (loaded?.aiSummary) setSummary(loaded.aiSummary);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load task details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    try {
      const res = await taskService.update(id, { status: newStatus });
      setTask(res.data?.task || { ...task, status: newStatus });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleGenerateSummary = async () => {
    setSummarizing(true);
    setError('');
    try {
      const res = await aiService.summarizeTask(id);
      setSummary(res.data?.summary || 'No summary returned.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate AI summary.');
    } finally {
      setSummarizing(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this task permanently?')) return;
    try {
      await taskService.remove(id);
      navigate('/tasks');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task.');
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-6 text-sm text-slate-500">
        Loading task details...
      </div>
    );
  }

  if (!task) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-6 text-sm text-red-600">
        {error || 'Task not found.'}
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link to="/tasks" className="text-sm text-slate-600 hover:text-slate-900">
          ← Back to Tasks
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to={`/tasks/${id}/edit`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 bg-white text-slate-700 text-sm font-medium rounded-md hover:bg-slate-50"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit</span>
          </Link>
          {isAdmin && (
            <button
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-200 bg-red-50 text-red-700 text-sm font-medium rounded-md hover:bg-red-100"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">{task.title}</h1>
            <p className="text-xs text-slate-500 mt-1">
              Created by {task.createdBy?.name || 'Unknown'} • Due {formatDate(task.dueDate)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
          </div>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
            Description
          </h2>
          <p className="text-sm text-slate-700 whitespace-pre-wrap">{task.description}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 text-sm">
          <div>
            <span className="text-slate-500">Assigned to: </span>
            <span className="font-medium text-slate-900">
              {task.assignedTo?.name || 'Unassigned'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500">Update Status:</span>
            <select
              value={task.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="px-2.5 py-1 border border-slate-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {task.attachmentUrl && (
          <div className="pt-3 border-t border-slate-100">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
              Attachment
            </h2>
            <a
              href={task.attachmentUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-md text-sm text-slate-700 hover:bg-slate-50"
            >
              <Paperclip className="w-4 h-4" />
              <span>View Uploaded Attachment</span>
            </a>
          </div>
        )}
      </div>

      {/* AI Task Summarization */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">AI Task Summary</h2>
            <p className="text-xs text-slate-500">
              Generate a concise summary of this task using the backend AI service.
            </p>
          </div>
          <button
            onClick={handleGenerateSummary}
            disabled={summarizing}
            className="inline-flex items-center gap-2 px-3 py-2 bg-slate-900 text-white text-xs font-medium rounded-md hover:bg-slate-800 disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{summarizing ? 'Generating...' : 'Generate Summary'}</span>
          </button>
        </div>

        {summary ? (
          <div className="p-3 rounded-md bg-slate-50 border border-slate-200 text-sm text-slate-700 whitespace-pre-wrap">
            {summary}
          </div>
        ) : (
          <p className="text-sm text-slate-400">No AI summary generated yet.</p>
        )}
      </div>
    </div>
  );
}
