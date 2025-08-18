import React, { useRef, useEffect } from 'react';
import { EnergyLevel, MainView } from '../App';
import { ArchiveIcon, SettingsIcon, SunIcon, CommandIcon, ListIcon, LayoutGridIcon, ChartBarIcon } from './Icons';
import { Tooltip } from './Tooltip';
import { Tabs, TabsList, TabsTrigger } from './ui/Tabs';

const filterOptions: { name: EnergyLevel | 'all' | 'today'; label: string, icon?: React.ReactNode, color?: string }[] = [
    { name: 'today', label: 'Today', icon: <SunIcon className="h-4 w-4" /> },
    { name: 'all', label: 'All' },
    { name: 'deep-focus', color: 'bg-deep-focus', label: 'Deep Focus' },
    { name: 'creative', color: 'bg-creative', label: 'Creative' },
    { name: 'shallow', color: 'bg-shallow', label: 'Shallow' },
    { name: 'recovery', color: 'bg-recovery', label: 'Recovery' },
];

interface HeaderProps {
    filter: EnergyLevel | 'all' | 'today';
    setFilter: (filter: EnergyLevel | 'all' | 'today') => void;
    mainView: MainView;
    setMainView: (mode: MainView) => void;
    onOpenArchive: () => void;
    onOpenSettings: () => void;
    onOpenCommandMenu: () => void;
}

export const Header: React.FC<HeaderProps> = React.memo(({ filter, setFilter, mainView, setMainView, onOpenArchive, onOpenSettings, onOpenCommandMenu }) => {
    
    const tabsListRef = useRef<HTMLDivElement>(null);
    const activeTabIndicatorRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const list = tabsListRef.current;
        const indicator = activeTabIndicatorRef.current;
        if (!list || !indicator) return;

        const activeTrigger = list.querySelector<HTMLButtonElement>('.tabs-trigger[data-state="active"]');
        if (activeTrigger) {
            indicator.style.setProperty('--tabs-trigger-left', `${activeTrigger.offsetLeft}px`);
            indicator.style.setProperty('--tabs-trigger-width', `${activeTrigger.offsetWidth}px`);
        }
    }, [filter, mainView]);


    return (
        <header>
            <div className="relative flex justify-between items-center">
                <div className="text-left">
                    <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-primary">
                        EnergyFlow
                    </h1>
                    <p className="hidden sm:block mt-1 text-base text-muted-foreground">
                        Align your tasks with your natural energy.
                    </p>
                </div>
                <div className="flex items-center gap-1">
                    <Tooltip content="Command Menu (⌘K)">
                        <button
                            onClick={onOpenCommandMenu}
                            className="p-2 rounded-full text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-colors"
                            aria-label="Open command menu"
                        >
                            <CommandIcon className="h-6 w-6" />
                        </button>
                    </Tooltip>
                     <Tooltip content="Archived Tasks">
                        <button
                            onClick={onOpenArchive}
                            className="p-2 rounded-full text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-colors"
                            aria-label="Open archive"
                        >
                            <ArchiveIcon className="h-6 w-6" />
                        </button>
                     </Tooltip>
                     <Tooltip content="Settings & Shortcuts (?)">
                        <button
                            onClick={onOpenSettings}
                            className="p-2 rounded-full text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-colors"
                            aria-label="Open settings"
                        >
                            <SettingsIcon className="h-6 w-6" />
                        </button>
                     </Tooltip>
                      <div className="w-px h-6 bg-border mx-2"></div>
                     {/* View Switcher */}
                      <div className="flex items-center bg-muted/50 p-1 rounded-lg">
                        <Tooltip content="Dashboard">
                            <button
                                onClick={() => setMainView('dashboard')}
                                className={`p-1.5 rounded-md transition-colors ${mainView === 'dashboard' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:bg-background/50'}`}
                                aria-label="Switch to dashboard view"
                            >
                                <ChartBarIcon className="h-5 w-5" />
                            </button>
                        </Tooltip>
                        <Tooltip content="List View">
                            <button
                                onClick={() => setMainView('list')}
                                className={`p-1.5 rounded-md transition-colors ${mainView === 'list' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:bg-background/50'}`}
                                aria-label="Switch to list view"
                            >
                                <ListIcon className="h-5 w-5" />
                            </button>
                        </Tooltip>
                        <Tooltip content="Board View">
                            <button
                                onClick={() => setMainView('board')}
                                className={`p-1.5 rounded-md transition-colors ${mainView === 'board' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:bg-background/50'}`}
                                aria-label="Switch to board view"
                            >
                                <LayoutGridIcon className="h-5 w-5" />
                            </button>
                        </Tooltip>
                    </div>
                </div>
            </div>
            
            { (mainView === 'list') &&
                <Tabs defaultValue={filter} onValueChange={(value) => setFilter(value as any)} className="mt-6">
                    <TabsList ref={tabsListRef} className="tabs-list relative grid w-full grid-cols-2 sm:grid-cols-6 p-1 h-auto bg-transparent border border-border rounded-lg">
                        {filterOptions.map(opt => {
                            return (
                                <TabsTrigger 
                                    key={opt.name} 
                                    value={opt.name} 
                                    className="tabs-trigger flex items-center justify-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 focus:relative focus:z-10 data-[state=inactive]:hover:bg-muted data-[state=active]:text-foreground data-[state=inactive]:text-muted-foreground data-[state=active]:bg-card data-[state=active]:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {opt.icon}
                                    {opt.color && <span className={`h-2 w-2 rounded-full ${opt.color}`}></span>}
                                    {opt.label}
                                </TabsTrigger>
                            );
                        })}
                        <span ref={activeTabIndicatorRef} className="active-tab-indicator absolute bottom-0 h-1 bg-primary transition-all duration-300 ease-in-out"></span>
                    </TabsList>
                </Tabs>
            }
        </header>
    );
});