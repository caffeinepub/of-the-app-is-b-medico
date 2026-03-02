import { useEffect, useRef } from 'react';

interface CircularProgressIndicatorProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
}

export default function CircularProgressIndicator({
  percentage,
  size = 120,
  strokeWidth = 10,
  color = 'oklch(0.55 0.12 165)',
  label,
}: CircularProgressIndicatorProps) {
  const circleRef = useRef<SVGCircleElement>(null);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPct = Math.max(0, Math.min(100, percentage));

  useEffect(() => {
    if (circleRef.current) {
      const offset = circumference - (clampedPct / 100) * circumference;
      circleRef.current.style.strokeDashoffset = String(offset);
    }
  }, [clampedPct, circumference]);

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-muted/40"
          />
          {/* Progress circle */}
          <circle
            ref={circleRef}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
            style={{ transition: 'stroke-dashoffset 0.8s ease-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display font-bold text-2xl text-foreground">{clampedPct}%</span>
          {label && <span className="text-xs text-muted-foreground font-medium">{label}</span>}
        </div>
      </div>
    </div>
  );
}
