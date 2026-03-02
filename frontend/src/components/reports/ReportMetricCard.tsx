import { type LucideIcon } from 'lucide-react';

interface ReportMetricCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: 'mint' | 'lavender' | 'peach' | 'sky' | 'success' | 'warning' | 'danger';
  subtitle?: string;
}

const COLOR_MAP = {
  mint: 'bg-mint-light text-mint dark:bg-mint/10',
  lavender: 'bg-lavender-light text-lavender dark:bg-lavender/10',
  peach: 'bg-peach-light text-peach dark:bg-peach/10',
  sky: 'bg-sky-light text-sky dark:bg-sky/10',
  success: 'bg-success-light text-success dark:bg-success/10',
  warning: 'bg-warning-light text-warning dark:bg-warning/10',
  danger: 'bg-danger-light text-danger dark:bg-danger/10',
};

export default function ReportMetricCard({ label, value, icon: Icon, color, subtitle }: ReportMetricCardProps) {
  return (
    <div className={`rounded-2xl p-4 ${COLOR_MAP[color]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold opacity-80">{label}</p>
          <p className="font-display text-3xl font-bold mt-1">{value}</p>
          {subtitle && <p className="text-xs opacity-70 mt-0.5">{subtitle}</p>}
        </div>
        <div className="w-10 h-10 rounded-xl bg-white/30 dark:bg-black/20 flex items-center justify-center">
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
