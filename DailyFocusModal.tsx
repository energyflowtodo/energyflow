import React, { useEffect } from 'react';
import { Task } from '../App';
import { StarIcon } from './Icons';

interface DailyFocusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSetFocus: (taskId: string) => void;
  tasks: Task[];
}

export const DailyFocusModal: React.FC<DailyFocusModalProps> = React.memo(({ isOpen, onClose, onSetFocus, tasks }) => {
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-card rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-lg m-4 relative transition-all duration-300 flex flex-col animate-modal-in"
        onClick={(e) => e.stopPropagation()}
        style={{maxHeight: '80vh'}}
      >
        <div className="text-center">
            <StarIcon className="h-12 w-12 text-yellow-400 fill-current mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-card-foreground">What is your main focus for today?</h2>
            <p className="text-muted-foreground mt-2">Choosing one priority is a powerful way to ensure you make progress.</p>
        </div>
        
        <div className="overflow-y-auto flex-grow my-6 pr-2 -mr-2 space-y-2">
            {tasks.map(task => (
                <button
                    key={task.id}
                    onClick={() => onSetFocus(task.id)}
                    className="w-full text-left p-3 rounded-lg border border-border bg-background hover:bg-muted hover:border-primary transition-all flex items-center gap-3"
                >
                    <span className={`h-2.5 w-2.5 rounded-full bg-${task.energy} flex-shrink-0`}></span>
                    <span className="flex-grow truncate">{task.text}</span>
                </button>
            ))}
        </div>

        <div className="text-center">
            <button onClick={onClose} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Skip for now
            </button>
        </div>

      </div>
    </div>
  );
});