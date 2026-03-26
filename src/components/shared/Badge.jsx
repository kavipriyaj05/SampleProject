const statusConfig = {
  PENDING: {
    bg: 'bg-warning-50',
    text: 'text-warning-600',
    ring: 'ring-warning-500/20',
    dot: 'bg-warning-500',
    label: 'Pending',
  },
  APPROVED: {
    bg: 'bg-success-50',
    text: 'text-success-700',
    ring: 'ring-success-500/20',
    dot: 'bg-success-500',
    label: 'Approved',
  },
  REJECTED: {
    bg: 'bg-danger-50',
    text: 'text-danger-600',
    ring: 'ring-danger-500/20',
    dot: 'bg-danger-500',
    label: 'Rejected',
  },
  CANCELLED: {
    bg: 'bg-neutral-100',
    text: 'text-neutral-600',
    ring: 'ring-neutral-400/20',
    dot: 'bg-neutral-400',
    label: 'Cancelled',
  },
};

const Badge = ({ status, size = 'md' }) => {
  const config = statusConfig[status] || statusConfig.PENDING;

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ring-1 ring-inset ${config.bg} ${config.text} ${config.ring} ${sizeClasses[size]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
};

export default Badge;
