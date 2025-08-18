import React from 'react';
import { ChevronDownIcon } from './Icons';

export type SortOrder = 'default' | 'created-desc' | 'due-date-asc' | 'title-asc' | 'energy';

interface TaskFiltersAndSortProps {
    sortOrder: SortOrder;
    onSortOrderChange: (order: SortOrder) => void;
    allTags: string[];
    activeTag: string | null;
    onTagChange: (tag: string | null) => void;
}

const sortOptions: { value: SortOrder, label: string }[] = [
    { value: 'default', label: 'Default Order' },
    { value: 'created-desc', label: 'Newest First' },
    { value: 'due-date-asc', label: 'By Due Date' },
    { value: 'title-asc', label: 'By Title (A-Z)' },
    { value: 'energy', label: 'By Energy' },
];

const Dropdown: React.FC<{
    trigger: React.ReactNode;
    children: React.ReactNode;
}> = ({ trigger, children }) => {
    return (
        <div className="relative inline-block text-left custom-dropdown">
            <div>{trigger}</div>
            <div className="dropdown-menu origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-card ring-1 ring-black ring-opacity-5 z-20">
                <div className="py-1" role="menu" aria-orientation="vertical">
                    {children}
                </div>
            </div>
        </div>
    );
};

export const TaskFiltersAndSort: React.FC<TaskFiltersAndSortProps> = ({
    sortOrder,
    onSortOrderChange,
    allTags,
    activeTag,
    onTagChange,
}) => {
    const activeSortLabel = sortOptions.find(o => o.value === sortOrder)?.label || 'Sort';
    const activeTagLabel = activeTag || 'All Tags';

    return (
        <div className="my-4 flex flex-col sm:flex-row items-center justify-end gap-2">
            <div className="flex gap-2 w-full sm:w-auto">
                {/* Tag Filter */}
                <Dropdown
                    trigger={
                        <button className="inline-flex justify-center w-full sm:w-auto rounded-md border border-border shadow-sm px-4 py-2 bg-card text-sm font-medium text-muted-foreground hover:bg-muted focus:outline-none">
                            {activeTagLabel}
                            <ChevronDownIcon className="-mr-1 ml-2 h-5 w-5" />
                        </button>
                    }
                >
                    <a href="#" onClick={(e) => { e.preventDefault(); onTagChange(null); }}
                        className={`block px-4 py-2 text-sm ${!activeTag ? 'bg-muted text-foreground' : 'text-card-foreground hover:bg-muted'}`}
                    >
                        All Tags
                    </a>
                    {allTags.map(tag => (
                        <a href="#" key={tag} onClick={(e) => { e.preventDefault(); onTagChange(tag); }}
                            className={`block px-4 py-2 text-sm ${activeTag === tag ? 'bg-muted text-foreground' : 'text-card-foreground hover:bg-muted'}`}
                        >
                            {tag}
                        </a>
                    ))}
                </Dropdown>

                {/* Sort Order */}
                <Dropdown
                    trigger={
                        <button className="inline-flex justify-center w-full sm:w-auto rounded-md border border-border shadow-sm px-4 py-2 bg-card text-sm font-medium text-muted-foreground hover:bg-muted focus:outline-none">
                            Sort: {activeSortLabel}
                            <ChevronDownIcon className="-mr-1 ml-2 h-5 w-5" />
                        </button>
                    }
                >
                    {sortOptions.map(option => (
                        <a href="#" key={option.value} onClick={(e) => { e.preventDefault(); onSortOrderChange(option.value); }}
                            className={`block px-4 py-2 text-sm ${sortOrder === option.value ? 'bg-muted text-foreground' : 'text-card-foreground hover:bg-muted'}`}
                        >
                            {option.label}
                        </a>
                    ))}
                </Dropdown>
            </div>
        </div>
    );
};