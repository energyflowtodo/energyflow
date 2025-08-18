import React from 'react';
import { SearchIcon } from './Icons';

interface SearchEmptyStateProps {
  searchTerm: string;
}

export const SearchEmptyState: React.FC<SearchEmptyStateProps> = React.memo(({ searchTerm }) => {
    return (
        <div className="text-center py-16 px-4 flex flex-col items-center">
            <SearchIcon className="h-16 w-16 text-muted-foreground/30 mb-6" />
            <p className="text-foreground/80 text-lg font-medium">No results found</p>
            <p className="text-muted-foreground mt-1 max-w-sm truncate">
                Your search for "{searchTerm}" did not match any tasks.
            </p>
        </div>
    );
});
