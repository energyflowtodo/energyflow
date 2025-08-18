import React, { useEffect } from 'react';
import { XIcon } from './Icons';

interface ConfirmModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirmDestructive?: () => void;
  confirmDestructiveText?: string;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = React.memo(({ 
  isOpen, 
  onCancel, 
  onConfirm, 
  title, 
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirmDestructive,
  confirmDestructiveText,
}) => {
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div 
        className="bg-card rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-md m-4 relative transition-all duration-300 flex flex-col animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
            onClick={onCancel} 
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
        >
          <XIcon className="h-6 w-6" />
        </button>
        <h2 className="text-xl font-bold text-card-foreground">{title}</h2>
        <p className="text-muted-foreground mt-2 mb-6">{message}</p>
        
        <div className="flex justify-end gap-3">
            <button 
                onClick={onCancel}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-border bg-background hover:bg-muted transition-colors"
            >
                {cancelText}
            </button>
            {onConfirmDestructive && (
                <button 
                    onClick={onConfirmDestructive}
                    className="px-4 py-2 text-sm font-medium rounded-lg bg-red-600 text-primary-foreground hover:bg-red-700 transition-colors"
                >
                    {confirmDestructiveText}
                </button>
            )}
            <button 
                onClick={onConfirm}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
                {confirmText}
            </button>
        </div>
      </div>
    </div>
  );
});