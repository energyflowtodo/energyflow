import React from 'react';
import * as Icons from './Icons';

interface Action {
    label: string;
    handler: () => void;
    isDestructive?: boolean;
}

interface ContextMenuProps {
    x: number;
    y: number;
    onClose: () => void;
    actions: Action[];
}

const iconMap: { [key: string]: React.ComponentType<any> } = {
    'Start Timer': Icons.PlayIcon,
    'Copy Link': Icons.LinkIcon,
    'Delete Task': Icons.TrashIcon,
};

export const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, onClose, actions }) => {
    
    return (
        <div 
            style={{ top: y, left: x }}
            className="fixed z-50 animate-fade-in"
            onClick={onClose}
        >
            <div className="w-48 rounded-md shadow-lg bg-card ring-1 ring-border">
                <div className="py-1">
                    {actions.map((action) => {
                        const Icon = iconMap[action.label];
                        return (
                            <button
                                key={action.label}
                                onClick={action.handler}
                                className={`w-full text-left flex items-center gap-3 px-4 py-2 text-sm ${
                                    action.isDestructive 
                                    ? 'text-red-500 hover:bg-red-500/10' 
                                    : 'text-card-foreground hover:bg-muted'
                                }`}
                            >
                                {Icon && <Icon className="h-4 w-4" />}
                                {action.label}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
