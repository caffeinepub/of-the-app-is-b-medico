import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmergencyAlertIndicatorProps {
  medicineName: string;
  onDismiss: () => void;
}

export default function EmergencyAlertIndicator({ medicineName, onDismiss }: EmergencyAlertIndicatorProps) {
  return (
    <div className="fixed top-4 left-4 right-4 z-50 animate-slide-up">
      <div className="bg-danger/10 border border-danger/30 rounded-2xl p-4 shadow-card">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-danger/20 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-danger" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold text-danger text-base">Emergency Alert Sent</p>
            <p className="text-sm text-foreground/80 mt-0.5">
              <span className="font-semibold">{medicineName}</span> — 3 consecutive doses missed.
              Emergency contact has been notified.
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onDismiss}
            className="w-8 h-8 rounded-full flex-shrink-0 text-danger hover:bg-danger/10"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
