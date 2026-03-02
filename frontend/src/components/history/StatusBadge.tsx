type CompletionStatus = 'completed' | 'stopped' | 'frequently_missed';

interface StatusBadgeProps {
  status: CompletionStatus;
}

const STATUS_CONFIG: Record<CompletionStatus, { label: string; className: string }> = {
  completed: {
    label: 'Completed Successfully',
    className: 'bg-success-light text-success dark:bg-success/20',
  },
  stopped: {
    label: 'Stopped Midway',
    className: 'bg-warning-light text-warning dark:bg-warning/20',
  },
  frequently_missed: {
    label: 'Frequently Missed',
    className: 'bg-peach-light text-peach dark:bg-peach/20',
  },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${config.className}`}>
      {config.label}
    </span>
  );
}
