import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import useAuth from '../hooks/useAuth';
import { taskService, userService } from '../services/api';
import { PRIORITIES, STATUSES, validateAttachmentFile } from '../utils/formatters';

const taskSchema = z.object({
  title: z.string().min(2, 'Title is required'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  priority: z.enum(['Low', 'Medium', 'High']),
  status: z.enum(['Pending', 'In Progress', 'Completed']),
  dueDate: z.string().optional(),
  assignedTo: z.string().optional(),
});

export default function TaskFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [users, setUsers] = useState([]);
  const [attachment, setAttachment] = useState(null);
  const [fileError, setFileError] = useState('');
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(isEdit);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'Medium',
      status: 'Pending',
      dueDate: '',
      assignedTo: '',
    },
  });

  useEffect(() => {
    if (isAdmin) {
      userService
        .list()
        .then((res) => {
          const list = Array.isArray(res.data) ? res.data : res.data?.users || [];
          setUsers(list);
        })
        .catch(() => {});
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    taskService
      .getOne(id)
      .then((res) => {
        if (!active) return;
        const task = res.data?.task || res.data;
        reset({
          title: task.title || '',
          description: task.description || '',
          priority: task.priority || 'Medium',
          status: task.status || 'Pending',
          dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
          assignedTo: task.assignedTo?._id || task.assignedTo || '',
        });
      })
      .catch((err) => {
        if (!active) return;
        setServerError(err.response?.data?.message || 'Unable to load task.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEdit, reset]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    const err = validateAttachmentFile(file);
    setFileError(err || '');
    setAttachment(err ? null : file);
  };

  const onSubmit = async (data) => {
    setServerError('');
    if (fileError) return;

    try {
      if (isEdit) {
        await taskService.update(id, data);
        if (attachment) {
          const fd = new FormData();
          fd.append('attachment', attachment);
          await taskService.uploadAttachment(id, fd);
        }
        navigate(`/tasks/${id}`);
      } else {
        const fd = new FormData();
        Object.entries(data).forEach(([key, val]) => {
          if (val) fd.append(key, val);
        });
        if (attachment) {
          fd.append('attachment', attachment);
        }
        const res = await taskService.create(fd);
        const created = res.data?.task || res.data;
        navigate(created?._id ? `/tasks/${created._id}` : '/tasks');
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to save task.');
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-6 text-sm text-slate-500">
        Loading task...
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">
          {isEdit ? 'Edit Task' : 'Create Task'}
        </h1>
        <Link to="/tasks" className="text-sm text-slate-600 hover:text-slate-900">
          Back to Tasks
        </Link>
      </div>

      {serverError && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
          {serverError}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
      >
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
          <input
            type="text"
            {...register('title')}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            placeholder="Short task name"
          />
          {errors.title && (
            <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
          <textarea
            rows={4}
            {...register('description')}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            placeholder="Details about the work..."
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
            <select
              {...register('priority')}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
            <select
              {...register('status')}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
            <input
              type="date"
              {...register('dueDate')}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
        </div>

        {isAdmin && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Assign To
            </label>
            <select
              {...register('assignedTo')}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Attachment (optional, max 5 MB)
          </label>
          <input
            type="file"
            onChange={handleFileChange}
            className="block w-full text-sm text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-slate-300 file:text-xs file:font-medium file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100"
          />
          {fileError && <p className="mt-1 text-xs text-red-600">{fileError}</p>}
        </div>

        <div className="pt-2 flex items-center justify-end gap-3">
          <Link
            to="/tasks"
            className="px-4 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-md hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-md hover:bg-slate-800 disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </form>
    </div>
  );
}
