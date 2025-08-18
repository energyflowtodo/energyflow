import React, { useState } from 'react';
import { EnergyLevel, Project, TaskTemplate } from '../App';
import { ArrowUpIcon, ClipboardListIcon } from './Icons';
import { Tooltip } from './Tooltip';

const energyOptions: { value: EnergyLevel; label: string; color: string; ring: string }[] = [
  { value: 'deep-focus', label: 'Deep Focus', color: 'bg-deep-focus', ring: 'ring-deep-focus' },
  { value: 'creative', label: 'Creative', color: 'bg-creative', ring: 'ring-creative' },
  { value: 'shallow', label: 'Shallow', color: 'bg-shallow', ring: 'ring-shallow' },
  { value: 'recovery', label: 'Recovery', color: 'bg-recovery', ring: 'ring-recovery' },
];

interface AddTaskFormProps {
  onAddTask: (text: string, energy: EnergyLevel, tags: string[], projectId: string) => void;
  onUseTemplate: (templateId: string) => void;
  inputRef: React.RefObject<HTMLInputElement>;
  projects: Project[];
  templates: TaskTemplate[];
}

export const AddTaskForm: React.FC<AddTaskFormProps> = React.memo(({ onAddTask, onUseTemplate, inputRef, projects, templates }) => {
  const [text, setText] = useState('');
  const [energy, setEnergy] = useState<EnergyLevel>('deep-focus');
  const [tags, setTags] = useState('');
  const [selectedProject, setSelectedProject] = useState<string>(projects[0]?.id || 'inbox');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      const tagArray = tags.split(',')
        .map(tag => tag.trim().startsWith('#') ? tag.trim() : `#${tag.trim()}`)
        .filter(tag => tag.length > 1);

      onAddTask(text.trim(), energy, tagArray, selectedProject);
      setText('');
      setTags('');
      setEnergy('deep-focus');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if(text.trim()){
        handleSubmit(e as any);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 rounded-xl shadow-lg space-y-4 bg-gradient-to-br from-card to-muted/30 border border-border/50 focus-within:shadow-primary/20 focus-within:border-primary/30 transition-all duration-300">
      <div className="flex items-center gap-3">
          <input
            ref={inputRef}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="What needs your energy? (Press 'n' to focus)"
            className="flex-grow bg-transparent text-xl placeholder:text-muted-foreground focus:outline-none w-full"
          />
           <button
              type="submit"
              className="flex-shrink-0 bg-primary text-primary-foreground p-2 rounded-full enabled:hover:bg-primary/90 transition-all duration-200 disabled:opacity-50 enabled:shadow-lg enabled:shadow-primary/30 enabled:hover:scale-110 enabled:active:scale-100"
              aria-label="Add Task"
              disabled={!text.trim()}
            >
              <ArrowUpIcon className="h-5 w-5" />
            </button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Energy Options */}
        <div className="flex items-center gap-3">
          {energyOptions.map(option => (
             <Tooltip key={option.value} content={option.label}>
                <button
                type="button"
                onClick={() => setEnergy(option.value)}
                className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 ease-out ${option.color} ${
                    energy === option.value ? `ring-2 ring-offset-2 ring-offset-card ${option.ring}` : 'scale-90 opacity-70 hover:opacity-100 hover:scale-100'
                }`}
                title={option.label}
                />
            </Tooltip>
          ))}
        </div>

        {/* Tags, Project, and Templates */}
        <div className="flex items-center gap-2">
           <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="Tags..."
            className="bg-muted text-sm placeholder:text-muted-foreground/80 focus:outline-none rounded-md px-2 py-1 w-24 sm:w-32"
          />
           <select 
             id="project-select"
             value={selectedProject}
             onChange={(e) => setSelectedProject(e.target.value)}
             className="bg-muted border-none text-foreground text-sm rounded-md px-2 py-1 focus:ring-2 focus:ring-ring focus:outline-none"
           >
             {projects.map(p => (
               <option key={p.id} value={p.id}>{p.name}</option>
             ))}
           </select>
           {templates.length > 0 && (
             <div className="relative custom-dropdown">
                <Tooltip content="Use Template">
                    <button type="button" className="p-1.5 rounded-md text-muted-foreground hover:bg-muted">
                        <ClipboardListIcon className="h-5 w-5" />
                    </button>
                </Tooltip>
                <div className="dropdown-menu origin-top-right absolute right-0 bottom-full mb-2 w-56 rounded-md shadow-lg bg-card ring-1 ring-border z-20">
                    <div className="py-1">
                        <div className="px-3 py-2 text-xs font-semibold text-muted-foreground">Select a template</div>
                        {templates.map(template => (
                            <button
                                key={template.id}
                                type="button"
                                onClick={() => onUseTemplate(template.id)}
                                className="w-full text-left block px-3 py-2 text-sm text-card-foreground hover:bg-muted"
                            >
                                {template.name}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
           )}
        </div>
      </div>
    </form>
  );
});