import React from 'react';
import { EnergyLevel } from '../App';
import { CheckCircleIcon, TrashIcon, XIcon } from './Icons';
import { Tooltip } from './Tooltip';

interface BulkActionBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onDelete: () => void;
  onComplete: () => void;
  onChangeEnergy: (energy: EnergyLevel) => void;
}

const energyOptions: { value: EnergyLevel; label: string; color: string }[] = [
  { value: 'deep-focus', label: 'Deep Focus', color: 'bg-deep-focus' },
  { value: 'creative', label: 'Creative', color: 'bg-creative' },
  { value: 'shallow', label: 'Shallow', color: 'bg-shallow' },
  { value: 'recovery', label: 'Recovery', color: 'bg-recovery' },
];

export const BulkActionBar: React.FC<BulkActionBarProps> = ({
  selectedCount,
  onClearSelection,
  onDelete,
  onComplete,
  onChangeEnergy,
}) => {
  if (selectedCount === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-full max-w-lg z-40 px-4 animate-slide-in-bottom">
      <div className="bg-card/80 backdrop-blur-lg rounded-xl shadow-2xl border border-border flex items-center justify-between p-2">
        <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-card-foreground px-2">{selectedCount} selected</span>
            
            <div className="h-6 w-px bg-border"></div>

            <Tooltip content="Mark as Complete">
                <button onClick={onComplete} className="p-2 text-muted-foreground hover:text-green-500 transition-colors" aria-label="Mark selected as complete">
                    <CheckCircleIcon className="h-5 w-5" />
                </button>
            </Tooltip>
            
            <div className="group relative">
                <Tooltip content="Change Energy">
                    <button className="p-2 text-muted-foreground hover:text-primary transition-colors" aria-label="Change energy of selected tasks">
                         <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72z"></path><path d="m14 7 3 3"></path><path d="M5 15.82 8.18 19"></path><path d="M12 12.82 15.18 16"></path><path d="M9 9.82 12.18 13"></path><path d="m7.5 4.5-1 1"></path><path d="m16.5 13.5-1 1"></path><path d="m19.5 10.5-1 1"></path></svg>
                    </button>
                </Tooltip>
                 <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 p-1 bg-background rounded-lg shadow-lg border border-border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all flex gap-1">
                    {energyOptions.map(opt => (
                        <Tooltip key={opt.value} content={opt.label}>
                            <button onClick={() => onChangeEnergy(opt.value)} className={`w-7 h-7 rounded-md ${opt.color}`}></button>
                        </Tooltip>
                    ))}
                 </div>
            </div>

            <Tooltip content="Delete Selected">
                <button onClick={onDelete} className="p-2 text-muted-foreground hover:text-red-500 transition-colors" aria-label="Delete selected tasks">
                    <TrashIcon className="h-5 w-5" />
                </button>
            </Tooltip>

        </div>
        
        <Tooltip content="Clear Selection (Esc)">
            <button onClick={onClearSelection} className="p-2 text-muted-foreground hover:text-foreground">
                <XIcon className="h-5 w-5" />
            </button>
        </Tooltip>
      </div>
    </div>
  );
};