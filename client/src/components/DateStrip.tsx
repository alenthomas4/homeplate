import { format, addDays, isSameDay } from 'date-fns';
import { cn } from '../../../server/src/lib/utils';

interface DateStripProps {
  selectedDate: Date;
  onSelect: (date: Date) => void;
  maxDays?: number;
}

export function DateStrip({ selectedDate, onSelect, maxDays = 4 }: DateStripProps) {
  const today = new Date();
  const dates = Array.from({ length: maxDays }, (_, i) => addDays(today, i));

  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1">
      {dates.map((date) => {
        const isSelected = isSameDay(date, selectedDate);
        const isToday = isSameDay(date, today);
        return (
          <button
            key={date.toISOString()}
            onClick={() => onSelect(date)}
            className={cn(
              'flex flex-col items-center min-w-[4rem] px-3 py-2 rounded-xl transition-all text-center shrink-0',
              isSelected
                ? 'bg-primary text-primary-foreground shadow-soft'
                : 'bg-card text-foreground hover:bg-muted border border-border'
            )}
          >
            <span className="text-[10px] font-medium uppercase tracking-wider opacity-70">
              {isToday ? 'Today' : format(date, 'EEE')}
            </span>
            <span className="text-lg font-bold leading-tight">{format(date, 'd')}</span>
            <span className="text-[10px] opacity-70">{format(date, 'MMM')}</span>
          </button>
        );
      })}
    </div>
  );
}
