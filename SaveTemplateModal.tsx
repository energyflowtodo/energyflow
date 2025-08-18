import React, { useState, useEffect } from 'react';
import { XIcon, ClipboardListIcon } from './Icons';

interface SaveTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
}

export const SaveTemplateModal: React.FC<SaveTemplateModalProps> = ({ isOpen, onClose, onSave }) => {
  const [name, setName] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setName('');
    }
  }, [isOpen]);

  const handleSave = () => {
    if (name.trim()) {
      onSave(name.trim());
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-card rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-md m-4 relative transition-all duration-300 flex flex-col animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
            onClick={onClose} 
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
        >
          <XIcon className="h-6 w-6" />
        </button>
        <div className="flex flex-col items-center text-center">
            <ClipboardListIcon className="h-12 w-12 text-primary mb-4" />
            <h2 className="text-xl font-bold text-card-foreground">Save as Template</h2>
            <p className="text-muted-foreground mt-2 mb-6">Give this template a name so you can easily reuse it later.</p>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Weekly Report, New Project Setup"
              autoFocus
              className="w-full bg-muted border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
        
            <div className="flex justify-end gap-3 mt-6">
                <button 
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-sm font-medium rounded-lg border border-border bg-background hover:bg-muted transition-colors"
                >
                    Cancel
                </button>
                <button 
                    type="submit"
                    disabled={!name.trim()}
                    className="px-4 py-2 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                    Save Template
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};