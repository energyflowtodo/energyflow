import React, { useState } from 'react';
import { XIcon } from './Icons';

interface TagInputProps {
    tags: string[];
    onChange: (tags: string[]) => void;
}

export const TagInput: React.FC<TagInputProps> = ({ tags, onChange }) => {
    const [inputValue, setInputValue] = useState('');

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const newTag = inputValue.trim();
            if (newTag && !tags.includes(newTag)) {
                onChange([...tags, newTag]);
            }
            setInputValue('');
        } else if (e.key === 'Backspace' && !inputValue) {
            removeTag(tags.length - 1);
        }
    };

    const removeTag = (indexToRemove: number) => {
        onChange(tags.filter((_, index) => index !== indexToRemove));
    };
    
    const handleBlur = () => {
        const newTag = inputValue.trim();
        if (newTag && !tags.includes(newTag)) {
            onChange([...tags, newTag]);
        }
        setInputValue('');
    };

    return (
        <div className="tag-input-container">
            {tags.map((tag, index) => (
                <div key={index} className="tag-input-badge">
                    <span>{tag}</span>
                    <button
                        onClick={() => removeTag(index)}
                        className="ml-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 p-0.5"
                        aria-label={`Remove ${tag}`}
                    >
                        <XIcon className="h-3 w-3" />
                    </button>
                </div>
            ))}
            <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={handleBlur}
                placeholder={tags.length === 0 ? "Add tags..." : "Add more..."}
                className="flex-grow bg-transparent focus:outline-none text-sm p-1"
            />
        </div>
    );
};
