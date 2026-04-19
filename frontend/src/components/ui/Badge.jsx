import { STATUS_CONFIG, PRIORITY_CONFIG, SEVERITY_CONFIG } from '../../utils/helpers';

export function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || {};
  return (
    <span className={`badge ${cfg.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const cfg = PRIORITY_CONFIG[priority] || {};
  return (
    <span className={`badge ${cfg.color}`}>
      <span>{cfg.icon}</span>
      {cfg.label}
    </span>
  );
}

export function SeverityBadge({ severity }) {
  const cfg = SEVERITY_CONFIG[severity] || {};
  return <span className={`badge ${cfg.color}`}>{cfg.label}</span>;
}
