import { TrendingUp } from 'lucide-react';

interface AdherenceCardProps {
  percentage: number;
  streak: number;
}

export default function AdherenceCard({ percentage, streak }: AdherenceCardProps) {
  const getColor = (pct: number) => {
    if (pct >= 80) return 'text-success';
    if (pct >= 60) return 'text-warning';
    return 'text-danger';
  };

  const getBg = (pct: number) => {
    if (pct >= 80) return 'bg-success-light dark:bg-success/10';
    if (pct >= 60) return 'bg-warning-light dark:bg-warning/10';
    return 'bg-danger-light dark:bg-danger/10';
  };

  return (
    <div className={`rounded-2xl p-4 ${getBg(percentage)} flex items-center gap-4`}>
      <div className="flex-1">
        <p className="text-sm font-semibold text-muted-foreground">Overall Adherence</p>
        <p className={`font-display text-4xl font-bold mt-0.5 ${getColor(percentage)}`}>
          {percentage}%
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          🔥 {streak} day streak
        </p>
      </div>
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${getBg(percentage)}`}>
        <TrendingUp className={`w-7 h-7 ${getColor(percentage)}`} />
      </div>
    </div>
  );
}
