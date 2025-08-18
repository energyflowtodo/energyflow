import React from 'react';
import { Task } from '../App';
import { MinimizeIcon } from './Icons';

interface FocusViewProps {
  task: Task;
  mode: 'work' | 'break';
  secondsLeft: number;
  totalSeconds: number;
  onExit: () => void;
}

const RADIUS = 80;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const FocusView: React.FC<FocusViewProps> = ({ task, mode, secondsLeft, totalSeconds, onExit }) => {
  const progress = totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0;
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const offset = CIRCUMFERENCE - (progress / 100) * CIRCUMFERENCE;

  const timerColor = mode === 'work' ? 'text-deep-focus' : 'text-recovery';

  return (
    <div className="fixed inset-0 bg-background/95 backdrop-blur-2xl z-[100] flex flex-col items-center justify-center p-8 animate-fade-in">
        <button onClick={onExit} className="absolute top-6 right-6 p-2 text-muted-foreground hover:text-foreground rounded-full" aria-label="Exit Focus Mode">
            <MinimizeIcon className="h-7 w-7" />
        </button>

        <div className="text-center flex flex-col items-center justify-center">
            <p className="text-lg font-semibold text-muted-foreground mb-4">
                {mode === 'work' ? 'Focusing on:' : 'Time for a break'}
            </p>

            <h1 className="text-4xl lg:text-5xl font-bold text-foreground max-w-3xl">
                {mode === 'work' ? task.text : 'Relax and recharge.'}
            </h1>
            
            <div className="relative w-48 h-48 my-12">
                <svg className="w-full h-full" viewBox="0 0 180 180">
                  <circle className="text-border/20" strokeWidth="12" stroke="currentColor" fill="transparent" r={RADIUS} cx="90" cy="90" />
                  <circle
                    className={`${timerColor} transition-all duration-500`}
                    strokeWidth="12"
                    strokeDasharray={CIRCUMFERENCE}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r={RADIUS}
                    cx="90"
                    cy="90"
                    transform="rotate(-90 90 90)"
                  />
                  <text
                    x="50%"
                    y="50%"
                    textAnchor="middle"
                    dy=".3em"
                    className="text-5xl font-bold fill-current text-foreground"
                  >
                    {`${minutes}:${seconds < 10 ? '0' : ''}${seconds}`}
                  </text>
                </svg>
            </div>
        </div>

        <div className="absolute bottom-8 text-muted-foreground text-sm">
            Press <kbd className="px-2 py-1 text-xs font-semibold text-foreground bg-muted border border-border rounded-md">Esc</kbd> to exit focus mode.
        </div>
    </div>
  );
};
