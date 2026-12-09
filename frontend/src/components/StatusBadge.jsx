import { getPriorityBadgeClass, getStatusBadgeClass } from '../utils/formatters';

export function PriorityBadge({ priority }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getPriorityBadgeClass(
        priority
      )}`}
    >
      {priority || 'Low'}
    </span>
  );
}

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusBadgeClass(
        status
      )}`}
    >
      {status || 'Pending'}
    </span>
  );
}
