export default function EmptyState({ title, description, action }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
