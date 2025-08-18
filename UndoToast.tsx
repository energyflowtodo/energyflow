import React from 'react';
import { CheckCircleIcon } from './Icons';

interface UndoToastProps {
  onUndo: () => void;
  isVisible: boolean;
}

export const UndoToast: React.FC<UndoToastProps> = ({ onUndo, isVisible }) => {
  if (!isVisible) return null;

  return (
    <div 
      className="fixed bottom-4 left-1/2 -translate-x-1/2 w-full max-w-sm p-4 bg-secondary rounded-lg shadow-lg flex items-center justify-between animate-slide-in-bottom"
      role="alert"
      aria-live="assertive"
    >
      <div className="flex items-center gap-3">
        <CheckCircleIcon className="h-5 w-5 text-green-500" />
        <span className="text-secondary-foreground text-sm font-medium">Task deleted.</span>
      </div>
      <button
        onClick={onUndo}
        className="text-sm font-semibold text-deep-focus hover:underline"
      >
        Undo
      </button>
    </div>
  );
};
