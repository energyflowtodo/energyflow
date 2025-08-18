import React, {useState} from 'react';
import { EnergyLevel } from '../App';

interface ProgressSummaryProps {
  completed: number;
  total: number;
  onClearCompleted: () => void;
  filter: EnergyLevel | 'all' | 'today';
}

const AllDoneIllustration = () => (
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ animation: 'animate-svg-swoop-in 0.5s ease-out forwards' }}>
        <circle cx="40" cy="40" r="40" fill="hsl(var(--primary))"/>
        <path className="checkmark-path" d="M28 41.3333L36.6667 50L54.6667 32" stroke="hsl(var(--primary-foreground))" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
);


export const ProgressSummary: React.FC<ProgressSummaryProps> = React.memo(({ completed, total, onClearCompleted, filter }) => {
  const progressPercentage = total > 0 ? (completed / total) * 100 : 0;
  const [isHovered, setIsHovered] = useState(false);
  const allDone = total > 0 && completed === total;

  if (allDone) {
    return (
      <div className="my-6 p-4 bg-card rounded-lg shadow-sm flex flex-col items-center justify-center text-center animate-slide-in-bottom">
        <AllDoneIllustration />
        <h3 className="text-lg font-semibold mt-4">
            {filter === 'today' ? "All done for today!" : "Everything's complete!"}
        </h3>
        <p className="text-sm text-muted-foreground">
            {filter === 'today' ? "Enjoy your break, you've earned it." : "Great job clearing out your tasks."}
        </p>
      </div>
    );
  }

  return (
    <div className="my-6 p-4 bg-card rounded-lg shadow-sm">
      <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            <p>Today's Progress: {completed} / {total}</p>
          </div>
          {completed > 0 && (
            <button 
                onClick={onClearCompleted}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
            >
                {isHovered ? `Clear ${completed} Task(s)` : 'Clear Completed'}
            </button>
          )}
      </div>
      <div className="mt-2 w-full bg-muted rounded-full h-2">
        <div
          className="bg-gradient-to-r from-deep-focus to-creative rounded-full h-2 animate-fill-in"
          style={{ '--progress-width': `${progressPercentage}%` } as React.CSSProperties}
        ></div>
      </div>
    </div>
  );
});