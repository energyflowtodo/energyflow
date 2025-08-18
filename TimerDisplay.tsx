import React from 'react';
import { PlayIcon, PauseIcon, StopIcon, MaximizeIcon } from './Icons';

interface TimerDisplayProps {
  taskText: string;
  mode: 'work' | 'break';
  secondsLeft: number;
  isRunning: boolean;
  onToggle: () => void;
  onStop: () => void;
  onEnterFocusMode: () => void;
  totalSeconds: number;
}

const RADIUS = 40;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const TimerDisplay: React.FC<TimerDisplayProps> = React.memo(({
  taskText,
  mode,
  secondsLeft,
  isRunning,
  onToggle,
  onStop,
  onEnterFocusMode,
  totalSeconds
}) => {
  const progress = totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0;
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const offset = CIRCUMFERENCE - (progress / 100) * CIRCUMFERENCE;

  const timerColor = mode === 'work' ? 'text-deep-focus' : 'text-recovery';

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 lg:bottom-8 lg:right-8 w-[280px] bg-card/80 dark:bg-dark-card/80 backdrop-blur-lg p-4 rounded-2xl shadow-2xl border border-black/10 dark:border-white/10 flex items-center gap-4 animate-slide-in-bottom">
      <div className="relative w-20 h-20 flex-shrink-0">
        <svg className="w-full h-full" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            className="text-gray-200 dark:text-gray-700"
            strokeWidth="8"
            stroke="currentColor"
            fill="transparent"
            r={RADIUS}
            cx="50"
            cy="50"
          />
          {/* Progress circle */}
          <circle
            className={`${timerColor} transition-all duration-500`}
            strokeWidth="8"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            strokeLinecap="round"
            stroke="currentColor"
            fill="transparent"
            r={RADIUS}
            cx="50"
            cy="50"
            transform="rotate(-90 50 50)"
          />
          {/* Time text */}
          <text
            x="50"
            y="53"
            textAnchor="middle"
            alignmentBaseline="middle"
            className="text-xl font-bold fill-current text-foreground dark:text-dark-foreground"
          >
            {`${minutes}:${seconds < 10 ? '0' : ''}${seconds}`}
          </text>
        </svg>
      </div>

      <div className="flex-grow min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground dark:text-dark-muted-foreground">
          {mode === 'work' ? 'Focusing on' : 'Break'}
        </p>
        <p className="text-sm font-semibold text-foreground dark:text-dark-foreground truncate">
          {mode === 'work' ? taskText : 'Time to relax!'}
        </p>
        <div className="flex items-center gap-2 mt-2">
            <button
                onClick={onToggle}
                className={`flex items-center justify-center w-8 h-8 rounded-full ${timerColor} text-white hover:opacity-80 transition-opacity`}
                aria-label={isRunning ? 'Pause' : 'Resume'}
            >
                {isRunning ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
            </button>
            <button
                onClick={onStop}
                className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 text-foreground dark:text-dark-foreground hover:opacity-80 transition-opacity"
                aria-label="Stop timer"
            >
                <StopIcon className="h-4 w-4" />
            </button>
            <button
                onClick={onEnterFocusMode}
                className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 text-foreground dark:text-dark-foreground hover:opacity-80 transition-opacity"
                aria-label="Enter Focus Mode"
            >
                <MaximizeIcon className="h-4 w-4" />
            </button>
        </div>
      </div>
    </div>
  );
});