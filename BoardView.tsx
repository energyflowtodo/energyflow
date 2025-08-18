import React, { useState, useRef, useEffect } from 'react';
import { Task, EnergyLevel, Project } from '../App';
import { TaskCard } from './TaskCard';
import { XIcon } from './Icons';

const energyLevels: EnergyLevel[] = ['deep-focus', 'creative', 'shallow', 'recovery'];

const energyConfig: { [key in EnergyLevel]: { label: string; color: string } } = {
  'deep-focus': { label: 'Deep Focus', color: 'bg-deep-focus' },
  'creative': { label: 'Creative', color: 'bg-creative' },
  'shallow': { label: 'Shallow', color: 'bg-shallow' },
  'recovery': { label: 'Recovery', color: 'bg-recovery' },
};

interface QuickAddFormProps {
    onAdd: (text: string, projectId: string) => void;
    onCancel: () => void;
    projects: Project[];
}

const QuickAddForm: React.FC<QuickAddFormProps> = ({ onAdd, onCancel, projects }) => {
    const [text, setText] = useState('');
    const [projectId, setProjectId] = useState(projects[0]?.id || 'inbox');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        textareaRef.current?.focus();
    }, []);

    const handleSubmit = () => {
        if (text.trim()) {
            onAdd(text.trim(), projectId);
            setText('');
        }
    };
    
    return (
        <div className="quick-add-form animate-slide-in-bottom">
            <div className="bg-card rounded-lg shadow-sm p-2">
                <textarea
                    ref={textareaRef}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleSubmit(); if (e.key === 'Escape') onCancel()}}
                    placeholder="Enter a title for this card..."
                    rows={3}
                />
            </div>
            <div className="quick-add-actions">
                <button onClick={handleSubmit} className="bg-primary text-primary-foreground">Add Card</button>
                <button onClick={onCancel} className="text-muted-foreground hover:bg-muted p-2 rounded-md"><XIcon className="h-4 w-4"/></button>
                <select 
                    value={projectId} 
                    onChange={e => setProjectId(e.target.value)}
                    className="bg-muted border-none text-foreground text-xs rounded-md px-2 py-1 focus:ring-2 focus:ring-ring focus:outline-none"
                >
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
            </div>
        </div>
    );
};


interface BoardViewProps {
  tasks: Task[];
  projects: Project[];
  onUpdateTaskEnergy: (taskId: string, newEnergy: EnergyLevel) => void;
  onOpenDetailPanel: (task: Task) => void;
  onAddTask: (text: string, energy: EnergyLevel, tags: string[], projectId: string) => void;
}

export const BoardView: React.FC<BoardViewProps> = ({ tasks, projects, onUpdateTaskEnergy, onOpenDetailPanel, onAddTask }) => {
  const [draggingOverColumn, setDraggingOverColumn] = useState<EnergyLevel | null>(null);
  const [addingToColumn, setAddingToColumn] = useState<EnergyLevel | null>(null);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, energy: EnergyLevel) => {
    e.preventDefault();
    setDraggingOverColumn(energy);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    setDraggingOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, energy: EnergyLevel) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      onUpdateTaskEnergy(taskId, energy);
    }
    setDraggingOverColumn(null);
  };

  const tasksByEnergy = tasks.reduce((acc, task) => {
    (acc[task.energy] = acc[task.energy] || []).push(task);
    return acc;
  }, {} as Record<EnergyLevel, Task[]>);

  return (
    <div className="mt-6 flex gap-4 overflow-x-auto pb-4">
      {energyLevels.map((energy) => {
        const columnTasks = tasksByEnergy[energy] || [];
        const config = energyConfig[energy];

        return (
          <div
            key={energy}
            className={`board-column h-full w-72 flex-shrink-0 rounded-lg bg-muted/50 transition-colors flex flex-col ${draggingOverColumn === energy ? 'dragging-over' : ''}`}
            onDragOver={(e) => handleDragOver(e, energy)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, energy)}
          >
            <div className="p-3 sticky top-0 bg-muted/50 backdrop-blur-sm z-10">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full ${config.color}`}></span>
                {config.label}
                <span className="ml-auto text-sm font-normal text-muted-foreground bg-background rounded-full w-6 h-5 flex items-center justify-center">{columnTasks.length}</span>
              </h3>
            </div>
            <div className="p-2 space-y-3 flex-grow overflow-y-auto">
              {columnTasks.map((task) => {
                const project = projects.find(p => p.id === task.projectId);
                return (
                    <TaskCard key={task.id} task={task} project={project} onOpenDetailPanel={onOpenDetailPanel} />
                );
              })}
              {columnTasks.length === 0 && addingToColumn !== energy && (
                <div className="p-4 text-center text-sm text-muted-foreground">
                    No tasks here.
                </div>
              )}
            </div>
             <div className="p-2 border-t border-border/50">
              {addingToColumn === energy ? (
                  <QuickAddForm 
                      projects={projects}
                      onAdd={(text, projectId) => {
                          onAddTask(text, energy, [], projectId);
                          setAddingToColumn(null);
                      }}
                      onCancel={() => setAddingToColumn(null)}
                  />
              ) : (
                  <button 
                      onClick={() => setAddingToColumn(energy)}
                      className="w-full text-left text-sm p-2 rounded-md text-muted-foreground hover:bg-card/50 transition-colors"
                  >
                      + Add a card
                  </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};