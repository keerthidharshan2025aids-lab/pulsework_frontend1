import { useEffect, useState } from 'react';
import { userService, taskService } from '../services/api';
import EmptyState from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    userService
      .list()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : res.data?.users || [];
        setUsers(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load users.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUpdateUser = async (userId, updates) => {
    setError('');
    try {
      const res = await userService.updateRoleStatus(userId, updates);
      const updated = res.data?.user || res.data;
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, ...updated, ...updates } : u))
      );
      if (selectedUser?._id === userId) {
        setSelectedUser((prev) => ({ ...prev, ...updated, ...updates }));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user.');
    }
  };

  const handleSelectUser = async (userItem) => {
    setSelectedUser(userItem);
    try {
      const res = await taskService.list({ assignedTo: userItem._id });
      const list = Array.isArray(res.data) ? res.data : res.data?.tasks || [];
      setAssignedTasks(list);
    } catch {
      setAssignedTasks([]);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">User Management</h1>
        <p className="text-sm text-slate-500">
          Manage member roles, activation status, and assigned tasks.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-lg p-6 text-sm text-slate-500">
          Loading users...
        </div>
      ) : users.length === 0 ? (
        <EmptyState title="No users found" description="Registered users will appear here." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {users.map((u) => {
                  const isActive = u.isActive !== false;
                  return (
                    <tr key={u._id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-900">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={u.role || 'Member'}
                          onChange={(e) =>
                            handleUpdateUser(u._id, { role: e.target.value })
                          }
                          className="px-2 py-1 border border-slate-300 rounded-md text-xs bg-white"
                        >
                          <option value="Member">Member</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() =>
                            handleUpdateUser(u._id, { isActive: !isActive })
                          }
                          className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleSelectUser(u)}
                          className="text-xs font-medium text-slate-700 hover:text-slate-900 underline"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5">
            {selectedUser ? (
              <div className="space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    {selectedUser.name}
                  </h2>
                  <p className="text-xs text-slate-500">{selectedUser.email}</p>
                  <p className="text-xs text-slate-600 mt-1">
                    Role: <span className="font-medium">{selectedUser.role}</span>
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
                    Assigned Tasks ({assignedTasks.length})
                  </h3>
                  {assignedTasks.length === 0 ? (
                    <p className="text-xs text-slate-500">No tasks assigned.</p>
                  ) : (
                    <ul className="space-y-2">
                      {assignedTasks.map((task) => (
                        <li
                          key={task._id}
                          className="flex items-center justify-between gap-2 text-xs p-2 rounded bg-slate-50 border border-slate-200"
                        >
                          <span className="font-medium text-slate-800 truncate">
                            {task.title}
                          </span>
                          <StatusBadge status={task.status} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Select a user to view details and assigned tasks.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
