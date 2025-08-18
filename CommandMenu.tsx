import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Theme, EnergyLevel, Project, Task } from '../App';
import * as Icons from './Icons';

interface Command {
    id: string;
    type: 'action' | 'navigation' | 'task';
    title: string;
    category: string;
    icon: React.ReactNode;
    keywords?: string[];
    action?: () => void;
    task?: Task;
}

interface CommandMenuProps {
    isOpen: boolean;
    onClose: () => void;
    setTheme: (theme: Theme) => void;
    setFilter: (filter: EnergyLevel | 'all' | 'today') => void;
    setSettingsModalOpen: (isOpen: boolean) => void;
    projects: Project[];
    tasks: Task[];
    setSearchTerm: (term: string) => void;
    onOpenDetailPanel: (task: Task) => void;
}

export const CommandMenu: React.FC<CommandMenuProps> = ({
    isOpen,
    onClose,
    setTheme,
    setFilter,
    setSettingsModalOpen,
    projects,
    tasks,
    setSearchTerm,
    onOpenDetailPanel
}) => {
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    const commands: Command[] = useMemo(() => [
        // Actions
        { id: 'theme-light', type: 'action', title: 'Change theme to Light', category: 'Theme', icon: <Icons.SunIcon className="h-5 w-5" />, action: () => setTheme('light') },
        { id: 'theme-dark', type: 'action', title: 'Change theme to Dark', category: 'Theme', icon: <Icons.SunIcon className="h-5 w-5" />, action: () => setTheme('dark') },
        { id: 'theme-dusk', type: 'action', title: 'Change theme to Dusk', category: 'Theme', icon: <Icons.SunIcon className="h-5 w-5" />, action: () => setTheme('dusk') },
        { id: 'theme-forest', type: 'action', title: 'Change theme to Forest', category: 'Theme', icon: <Icons.SunIcon className="h-5 w-5" />, action: () => setTheme('forest') },
        { id: 'filter-today', type: 'action', title: "Filter: Today's Tasks", category: 'Filter', icon: <Icons.CalendarIcon className="h-5 w-5" />, action: () => setFilter('today') },
        { id: 'filter-all', type: 'action', title: 'Filter: All Tasks', category: 'Filter', icon: <Icons.ListTodoIcon className="h-5 w-5" />, action: () => setFilter('all') },
        { id: 'open-settings', type: 'action', title: 'Open Settings', category: 'General', icon: <Icons.SettingsIcon className="h-5 w-5" />, action: () => setSettingsModalOpen(true) },

        // Navigation (Projects)
        ...projects.map(p => ({
            id: `goto-project-${p.id}`,
            type: 'navigation' as const,
            title: `Go to project: ${p.name}`,
            category: 'Projects',
            icon: React.createElement(Icons[(p.icon + 'Icon') as keyof typeof Icons] || Icons.FolderIcon, { className: 'h-5 w-5' }),
            action: () => {
                setSearchTerm(`project:${p.name}`);
                const projectHeader = document.getElementById(`project-header-${p.id}`);
                projectHeader?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        })),

        // Tasks (will be filtered by query)
        ...tasks.map(t => ({
            id: `goto-task-${t.id}`,
            type: 'task' as const,
            title: t.text,
            category: 'Tasks',
            icon: <Icons.ListTodoIcon className="h-5 w-5" />,
            action: () => onOpenDetailPanel(t),
            task: t,
        }))

    ], [projects, tasks, setTheme, setFilter, setSettingsModalOpen, setSearchTerm, onOpenDetailPanel]);

    const filteredCommands = useMemo(() => {
        if (!query) {
            return commands.filter(cmd => cmd.type !== 'task');
        }
        const lowerQuery = query.toLowerCase();
        
        return commands.filter(cmd => {
            const titleMatch = cmd.title.toLowerCase().includes(lowerQuery);
            const categoryMatch = cmd.category.toLowerCase().includes(lowerQuery);
            const keywordsMatch = cmd.keywords?.some(k => k.toLowerCase().includes(lowerQuery));
            
            if(cmd.type === 'task') {
                return titleMatch;
            }

            return titleMatch || categoryMatch || keywordsMatch
        });
    }, [query, commands]);

    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
            setSelectedIndex(0);
        }
    }, [isOpen]);

    useEffect(() => {
        setSelectedIndex(0);
    }, [query]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isOpen) return;
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex(prev => (prev > 0 ? prev - 1 : filteredCommands.length - 1));
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex(prev => (prev < filteredCommands.length - 1 ? prev + 1 : 0));
            } else if (e.key === 'Enter') {
                e.preventDefault();
                const command = filteredCommands[selectedIndex];
                if (command?.action) {
                    command.action();
                    onClose();
                    setQuery('');
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, filteredCommands, selectedIndex, onClose]);

    useEffect(() => {
        listRef.current?.querySelector(`[data-index="${selectedIndex}"]`)?.scrollIntoView({
            block: 'nearest',
        });
    }, [selectedIndex]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-center items-start pt-[15vh]" onClick={onClose}>
            <div
                className="w-full max-w-lg bg-card rounded-xl shadow-2xl border border-border animate-modal-in"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center gap-3 p-3 border-b border-border">
                    <Icons.SearchIcon className="h-5 w-5 text-muted-foreground" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="Type a command or search..."
                        className="w-full bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
                    />
                </div>
                <div ref={listRef} className="max-h-[400px] overflow-y-auto p-2">
                    {filteredCommands.length > 0 ? (
                        Object.entries(
                            filteredCommands.reduce((acc, cmd) => {
                                (acc[cmd.category] = acc[cmd.category] || []).push(cmd);
                                return acc;
                            }, {} as Record<string, Command[]>)
                        ).map(([category, cmds]) => (
                            <div key={category} className="mb-2">
                                <h3 className="text-xs font-semibold text-muted-foreground px-2 py-1">{category}</h3>
                                {cmds.map((cmd) => {
                                     const project = cmd.task ? projects.find(p => p.id === cmd.task!.projectId) : null;
                                     return (
                                        <div
                                            key={cmd.id}
                                            data-index={filteredCommands.findIndex(c => c.id === cmd.id)}
                                            data-selected={filteredCommands.findIndex(c => c.id === cmd.id) === selectedIndex}
                                            onClick={() => { cmd.action?.(); onClose(); setQuery(''); }}
                                            className="command-menu-item flex items-center justify-between gap-3 p-2 rounded-md cursor-pointer text-card-foreground"
                                        >
                                            <div className="flex items-center gap-3 truncate">
                                                {cmd.icon}
                                                <span className="truncate">{cmd.title}</span>
                                            </div>
                                            {project && (
                                                <span className="text-xs text-muted-foreground flex-shrink-0">{project.name}</span>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-muted-foreground p-4">No results found.</p>
                    )}
                </div>
            </div>
        </div>
    );
};