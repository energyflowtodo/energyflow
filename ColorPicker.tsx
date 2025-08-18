import React from 'react';
import { CheckIcon } from './Icons';

const defaultColors = [ '#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef', '#ec4899', '#78716c' ];

interface ColorPickerProps {
    colors?: string[];
    selectedColor: string | undefined;
    onColorSelect: (color: string) => void;
}

export const ColorPicker: React.FC<ColorPickerProps> = ({ colors = defaultColors, selectedColor, onColorSelect }) => {
    return (
        <div className="grid grid-cols-6 gap-2">
            {colors.map(color => (
                <button
                    key={color}
                    type="button"
                    onClick={() => onColorSelect(color)}
                    className="w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                    style={{ backgroundColor: color }}
                    aria-label={`Select color ${color}`}
                >
                    {selectedColor === color && <CheckIcon className="h-5 w-5 text-white" />}
                </button>
            ))}
        </div>
    );
};
