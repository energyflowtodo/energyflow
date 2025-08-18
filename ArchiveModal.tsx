


import React, { useEffect } from 'react';
import { Task, EnergyLevel } from '../App';
import { XIcon, RestoreIcon, TrashIcon, ArchiveIcon } from './Icons';
import { Tooltip } from './Tooltip';

interface ArchiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  archivedTasks: Task[];
  onRestoreTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

const energyStyles: { [key in EnergyLevel]: { border: string } } = {
    'deep-focus': { border: 'border-deep-focus' },
    'creative': { border: 'border-creative' },
    'shallow': { border: 'border-shallow' },
    'recovery': { border: 'border-recovery' },
};

export const ArchiveModal: React.FC<ArchiveModalProps> = React.memo(({ isOpen, onClose, archivedTasks, onRestoreTask, onDeleteTask }) => {
    useEffect(() => {
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        if(isOpen) {
            window.addEventListener('keydown', handleEsc);
        }
        return () => {
            window.removeEventListener('keydown', handleEsc);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center"
            onClick={onClose}
        >
            <div 
                className="bg-card dark:bg-dark-card rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-lg m-4 relative transition-all duration-300 flex flex-col animate-modal-in"
                onClick={(e) => e.stopPropagation()}
                style={{maxHeight: '80vh'}}
            >
                <button 
                    onClick={onClose} 
                    className="absolute top-4 right-4 text-muted-foreground hover:text-foreground dark:hover:text-dark-foreground"
                >
                    <XIcon className="h-6 w-6" />
                </button>
                <h2 className="text-2xl font-bold text-center text-card-foreground dark:text-dark-card-foreground">Archived Tasks</h2>
                <p className="text-center text-muted-foreground dark:text-dark-muted-foreground mt-1 mb-6">Your completed accomplishments.</p>
                
                <div className="overflow-y-auto flex-grow pr-2 -mr-2">
                {archivedTasks.length > 0 ? (
                    <div className="space-y-3">
                        {archivedTasks.map(task => (
                            <div key={task.id} className={`group flex items-center justify-between p-3 rounded-lg border-l-4 ${energyStyles[task.energy].border} bg-muted dark:bg-dark-muted`}>
                                <span className="text-foreground dark:text-dark-foreground truncate">{task.text}</span>
                                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity ml-4">
                                    <Tooltip content="Restore Task">
                                        <button
                                            onClick={() => onRestoreTask(task.id)}
                                            className="text-gray-400 hover:text-green-500 transition-colors p-1"
                                            aria-label="Restore task"
                                        >
                                            <RestoreIcon className="h-5 w-5" />
                                        </button>
                                    </Tooltip>
                                    <Tooltip content="Delete Permanently">
                                        <button
                                            onClick={() => onDeleteTask(task.id)}
                                            className="text-gray-400 hover:text-red-500 transition-colors p-1"
                                            aria-label="Delete permanently"
                                        >
                                            <TrashIcon className="h-5 w-5" />
                                        </button>
                                    </Tooltip>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-10 flex flex-col items-center">
                        <ArchiveIcon className="h-16 w-16 text-muted-foreground/30 dark:text-dark-muted-foreground/30 mb-4" />
                        <p className="text-muted-foreground dark:text-dark-muted-foreground">The archive is empty.</p>
                        <p className="text-xs text-muted-foreground/80 dark:text-dark-muted-foreground/80">Completed tasks will appear here.</p>
                    </div>
                )}
                </div>
            </div>
        </div>
    );
});