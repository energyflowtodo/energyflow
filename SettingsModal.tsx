import React, { useEffect, useCallback, useState, SVGProps } from 'react';
import { XIcon, DownloadIcon, UploadIcon, ClipboardListIcon, TrashIcon, ChevronDownIcon } from './Icons';
import * as Icons from './Icons';
import { Theme, TaskTemplate, Project, EnergyLevel } from '../App';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/Tabs';

const iconMap: { [key: string]: (props: SVGProps<SVGSVGElement>) => JSX.Element } = {
  folder: Icons.FolderIcon,
  inbox: Icons.InboxIcon,
  briefcase: Icons.BriefcaseIcon,
  home: Icons.HomeIcon,
  book: Icons.BookOpenIcon,
  heart: Icons.HeartIcon,
  code: Icons.CodeIcon,
  shopping: Icons.ShoppingBagIcon,
  chart: Icons.ChartBarIcon,
  education: Icons.GraduationCapIcon,
  music: Icons.MusicIcon,
  travel: Icons.PlaneIcon,
};

const energyInfo: { [key in EnergyLevel]: { label: string; color: string } } = {
  'deep-focus': { label: 'Deep Focus', color: 'bg-deep-focus' },
  'creative': { label: 'Creative', color: 'bg-creative' },
  'shallow': { label: 'Shallow', color: 'bg-shallow' },
  'recovery': { label: 'Recovery', color: 'bg-recovery' },
};


interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  onExport: () => void;
  onImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
  workDuration: number;
  setWorkDuration: (duration: number) => void;
  breakDuration: number;
  setBreakDuration: (duration: number) => void;
  templates: TaskTemplate[];
  onDeleteTemplate: (templateId: string) => void;
  projects: Project[];
}

const shortcuts = [
    { key: 'N', description: 'Focus New Task input' },
    { key: 'S', description: 'Focus Search input' },
    { key: '?', description: 'Open this Settings panel' },
    { key: 'Esc', description: 'Close any open modal' },
    { key: '⌘/Ctrl + ↵', description: 'Save a new task' },
];

const themes: { name: Theme, label: string, colors: { bg: string, card: string, accent: string } }[] = [
    { name: 'light', label: 'Light', colors: { bg: 'bg-white', card: 'bg-slate-100', accent: 'bg-blue-500' } },
    { name: 'dark', label: 'Dark', colors: { bg: 'bg-gray-900', card: 'bg-gray-800', accent: 'bg-sky-400' } },
    { name: 'dusk', label: 'Dusk', colors: { bg: 'bg-[#211a2f]', card: 'bg-[#2f2545]', accent: 'bg-orange-400' } },
    { name: 'forest', label: 'Forest', colors: { bg: 'bg-[#1a241c]', card: 'bg-[#243528]', accent: 'bg-emerald-400' } },
    { name: 'ocean', label: 'Ocean', colors: { bg: 'bg-[#0f172a]', card: 'bg-[#1e293b]', accent: 'bg-cyan-400' } },
]

export const SettingsModal: React.FC<SettingsModalProps> = React.memo(({ 
    isOpen, onClose, theme, setTheme, onExport, onImport,
    workDuration, setWorkDuration, breakDuration, setBreakDuration,
    templates, onDeleteTemplate, projects
}) => {
  const [expandedTemplateId, setExpandedTemplateId] = useState<string | null>(null);
  
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
        window.addEventListener('keydown', handleEsc);
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  const handleDurationChange = useCallback((setter: (val: number) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = parseInt(e.target.value, 10);
      if (!isNaN(value) && value > 0) {
        setter(value);
      }
  }, []);

  const toggleExpand = (templateId: string) => {
    setExpandedTemplateId(prevId => prevId === templateId ? null : templateId);
  }

  if (!isOpen) return null;

  return (
    <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center"
        onClick={onClose}
    >
      <div 
        className="bg-card rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-lg m-4 relative transition-all duration-300 flex flex-col animate-modal-in"
        onClick={(e) => e.stopPropagation()}
        style={{maxHeight: '80vh'}}
      >
        <button 
            onClick={onClose} 
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
        >
          <XIcon className="h-6 w-6" />
        </button>
        <h2 className="text-2xl font-bold text-center text-card-foreground">Settings</h2>
        <p className="text-center text-muted-foreground mt-1 mb-6">Customize your EnergyFlow experience.</p>
        
        <div className="overflow-y-auto flex-grow pr-2 -mr-2">
            <Tabs defaultValue="appearance" className="w-full">
                <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="appearance">Appearance</TabsTrigger>
                    <TabsTrigger value="templates">Templates</TabsTrigger>
                    <TabsTrigger value="timer">Timer</TabsTrigger>
                    <TabsTrigger value="shortcuts">Shortcuts</TabsTrigger>
                    <TabsTrigger value="data">Data</TabsTrigger>
                </TabsList>
                 <TabsContent value="appearance" className="mt-6">
                     <h3 className="text-lg font-semibold text-card-foreground mb-4">Theme</h3>
                     <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                         {themes.map(t => (
                             <button key={t.name} onClick={() => setTheme(t.name)} className={`relative p-2 rounded-lg border-2 ${theme === t.name ? 'border-ring' : 'border-transparent'}`}>
                                 <div className={`aspect-video w-full ${t.colors.bg} rounded-md p-2 flex flex-col gap-1 overflow-hidden`}>
                                     <div className={`w-full h-3 ${t.colors.card} rounded-sm`}></div>
                                     <div className="flex items-center gap-1">
                                        <div className={`w-1/3 h-2 ${t.colors.card} rounded-sm`}></div>
                                        <div className={`w-2/3 h-2 ${t.colors.accent} rounded-sm`}></div>
                                     </div>
                                      <div className={`w-full h-2 ${t.colors.card} rounded-sm`}></div>
                                 </div>
                                 <p className="text-center text-sm mt-2 text-card-foreground">{t.label}</p>
                             </button>
                         ))}
                     </div>
                </TabsContent>
                <TabsContent value="templates" className="mt-6">
                    <h3 className="text-lg font-semibold text-card-foreground mb-4">Task Templates</h3>
                    <div className="space-y-2">
                        {templates.length > 0 ? templates.map(template => {
                            const project = projects.find(p => p.id === template.projectId);
                            const ProjectIcon = project ? (iconMap[project.icon] || Icons.FolderIcon) : Icons.FolderIcon;
                            const isExpanded = expandedTemplateId === template.id;

                            return (
                                <div key={template.id} className="bg-muted rounded-lg">
                                    <div className="flex items-center justify-between p-3">
                                        <button onClick={() => toggleExpand(template.id)} className="flex items-center gap-2 flex-1 min-w-0">
                                            <ChevronDownIcon className={`h-5 w-5 text-muted-foreground transition-transform ${isExpanded ? '' : '-rotate-90'}`} />
                                            <span className="font-medium text-foreground truncate">{template.name}</span>
                                        </button>
                                        <button
                                            onClick={() => onDeleteTemplate(template.id)}
                                            className="text-muted-foreground hover:text-red-500 transition-colors p-1"
                                            aria-label={`Delete ${template.name} template`}
                                        >
                                            <TrashIcon className="h-4 w-4" />
                                        </button>
                                    </div>
                                    <div className={`collapsible ${isExpanded ? 'open' : ''}`}>
                                        <div className="inner-collapsible">
                                            <div className="px-4 pb-4 border-t border-border space-y-3">
                                                <div className="flex items-center gap-2 text-sm pt-3">
                                                    <span className="font-semibold text-muted-foreground w-20">Project:</span>
                                                    {project ? (
                                                        <span className="flex items-center gap-1.5 text-foreground">
                                                            <ProjectIcon className="h-4 w-4" style={{color: project.color}} /> {project.name}
                                                        </span>
                                                    ) : <span className="text-foreground">None</span>}
                                                </div>
                                                 <div className="flex items-center gap-2 text-sm">
                                                    <span className="font-semibold text-muted-foreground w-20">Energy:</span>
                                                    <span className="flex items-center gap-1.5 text-foreground">
                                                        <span className={`h-2.5 w-2.5 rounded-full ${energyInfo[template.energy].color}`}></span>
                                                        {energyInfo[template.energy].label}
                                                    </span>
                                                </div>
                                                {template.tags && template.tags.length > 0 && (
                                                    <div className="flex items-start gap-2 text-sm">
                                                        <span className="font-semibold text-muted-foreground w-20 pt-1">Tags:</span>
                                                        <div className="flex flex-wrap gap-1.5">
                                                        {template.tags.map(tag => (
                                                            <span key={tag} className="px-1.5 py-0.5 text-xs rounded-md bg-background text-muted-foreground">{tag}</span>
                                                        ))}
                                                        </div>
                                                    </div>
                                                )}
                                                {template.subtasks && template.subtasks.length > 0 && (
                                                    <div className="flex items-start gap-2 text-sm">
                                                        <span className="font-semibold text-muted-foreground w-20">Subtasks:</span>
                                                        <ul className="list-disc list-inside text-foreground space-y-1">
                                                        {template.subtasks.map((st, i) => <li key={i}>{st.text}</li>)}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        }) : (
                            <div className="text-center py-8 flex flex-col items-center">
                                <ClipboardListIcon className="h-12 w-12 text-muted-foreground/30 mb-4" />
                                <p className="text-muted-foreground">No templates yet.</p>
                                <p className="text-xs text-muted-foreground/80">Save a task as a template from its detail view.</p>
                            </div>
                        )}
                    </div>
                </TabsContent>
                <TabsContent value="timer" className="mt-6">
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-card-foreground">Pomodoro Timer</h3>
                        <div className="flex items-center justify-between">
                            <label htmlFor="work-duration" className="text-muted-foreground">Focus duration (minutes)</label>
                            <input id="work-duration" type="number" min="1" value={workDuration} onChange={handleDurationChange(setWorkDuration)} className="w-20 bg-muted border border-border rounded-md px-2 py-1 text-center" />
                        </div>
                        <div className="flex items-center justify-between">
                            <label htmlFor="break-duration" className="text-muted-foreground">Break duration (minutes)</label>
                            <input id="break-duration" type="number" min="1" value={breakDuration} onChange={handleDurationChange(setBreakDuration)} className="w-20 bg-muted border border-border rounded-md px-2 py-1 text-center" />
                        </div>
                    </div>
                </TabsContent>
                <TabsContent value="shortcuts" className="mt-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {shortcuts.map(shortcut => (
                            <div key={shortcut.key} className="flex items-center gap-4">
                                <kbd className="px-3 py-1.5 text-sm font-semibold text-foreground bg-muted border border-border rounded-md">
                                    {shortcut.key}
                                </kbd>
                                <span className="text-muted-foreground">{shortcut.description}</span>
                            </div>
                        ))}
                    </div>
                </TabsContent>
                <TabsContent value="data" className="mt-6">
                    <h3 className="text-lg font-semibold text-card-foreground mb-4">Data Management</h3>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <button
                            onClick={onExport}
                            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-border bg-background hover:bg-muted transition-colors"
                        >
                            <DownloadIcon className="h-5 w-5" />
                            Export Data
                        </button>
                        <label className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-border bg-background hover:bg-muted transition-colors cursor-pointer">
                            <UploadIcon className="h-5 w-5" />
                            Import Data
                            <input type="file" accept=".json" className="hidden" onChange={onImport} />
                        </label>
                    </div>
                    <p className="text-xs text-muted-foreground mt-3 text-center">Importing will overwrite all current tasks. Please export your current data first as a backup.</p>
                </TabsContent>
            </Tabs>
        </div>
      </div>
    </div>
  );
});