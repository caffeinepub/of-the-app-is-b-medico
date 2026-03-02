import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ReminderTimePickerProps {
  times: string[];
  onChange: (times: string[]) => void;
}

export default function ReminderTimePicker({ times, onChange }: ReminderTimePickerProps) {
  const [newTime, setNewTime] = useState('08:00');

  const addTime = () => {
    if (!times.includes(newTime)) {
      const sorted = [...times, newTime].sort();
      onChange(sorted);
    }
  };

  const removeTime = (time: string) => {
    onChange(times.filter(t => t !== time));
  };

  return (
    <div className="space-y-3">
      {/* Existing times */}
      {times.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {times.map(time => (
            <div
              key={time}
              className="flex items-center gap-1.5 bg-mint-light dark:bg-mint/20 text-mint rounded-xl px-3 py-1.5"
            >
              <span className="text-base font-semibold">{time}</span>
              <button
                type="button"
                onClick={() => removeTime(time)}
                className="w-4 h-4 rounded-full hover:bg-mint/20 flex items-center justify-center"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add new time */}
      <div className="flex gap-2">
        <Input
          type="time"
          value={newTime}
          onChange={e => setNewTime(e.target.value)}
          className="h-12 text-base rounded-xl flex-1"
        />
        <Button
          type="button"
          onClick={addTime}
          className="h-12 px-4 rounded-xl bg-mint hover:bg-mint/90 text-white"
        >
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      {times.length === 0 && (
        <p className="text-sm text-muted-foreground">Add at least one reminder time</p>
      )}
    </div>
  );
}
