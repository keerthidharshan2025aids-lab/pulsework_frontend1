import useAuth from '../hooks/useAuth';

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="max-w-xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">User Profile</h1>
        <p className="text-sm text-slate-500">Your workspace account information.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase">Full Name</p>
          <p className="text-sm font-medium text-slate-900 mt-1">{user?.name || '—'}</p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500 uppercase">Email</p>
          <p className="text-sm font-medium text-slate-900 mt-1">{user?.email || '—'}</p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500 uppercase">Role</p>
          <span className="inline-block mt-1 px-2.5 py-0.5 text-xs font-medium rounded-full bg-slate-100 text-slate-800 border border-slate-200">
            {user?.role || 'Member'}
          </span>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500 uppercase">Status</p>
          <p className="text-sm text-emerald-700 font-medium mt-1">
            {user?.isActive === false ? 'Inactive' : 'Active'}
          </p>
        </div>
      </div>
    </div>
  );
}
