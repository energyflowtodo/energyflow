import React, { useState } from 'react';
import { Task, Project, EnergyLevel, Theme } from '../App';
import { TaskItem } from './TaskItem';
import { EmptyState } from './EmptyState';
import { SearchEmptyState } from './SearchEmptyState';
import { ProjectHeader } from './ProjectHeader';
import { PlusIcon } from './Icons';

interface TaskListProps {
  theme: Theme;
  filter: EnergyLevel | 'all' | 'today';
  projects: Project[];
  tasksByProject: Record<string, Task[]>;
  dailyFocusTask: Task | null;
  searchTerm: string;
  isReorderEnabled: boolean;
  focusedTaskId: string | null;
  selectedTaskIds: string[];
  onToggleSelection: (id: string, isShiftClick: boolean) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id:string) => void;
  onReorderTasks: (draggedId: string, droppedOnId: string, targetProjectId: string) => void;
  activeTimerTaskId: string | null;
  onAddProject: (name: string) => void;
  onUpdateProject: (id: string, updates: Partial<Pick<Project, 'name' | 'icon'>>) => void;
  onDeleteProject: (id: string) => void;
  onToggleProjectCollapse: (id: string) => void;
  onReorderProjects: (draggedId: string, droppedOnId: string) => void;
  onOpenDetailPanel: (task: Task) => void;
  onOpenContextMenu: (event: React.MouseEvent, taskId: string) => void;
  onFocusAddTask: () => void;
}

export const TaskList: React.FC<TaskListProps> = React.memo(({ 
    theme,
    filter,
    projects,
    tasksByProject,
    dailyFocusTask,
    searchTerm,
    isReorderEnabled, 
    focusedTaskId,
    selectedTaskIds,
    onToggleSelection,
    onToggleTask, 
    onDeleteTask, 
    onReorderTasks,
    activeTimerTaskId,
    onAddProject,
    onUpdateProject,
    onDeleteProject,
    onToggleProjectCollapse,
    onReorderProjects,
    onOpenDetailPanel,
    onOpenContextMenu,
    onFocusAddTask,
}) => {
  const [newProjectName, setNewProjectName] = useState('');
  const [isAddingProject, setIsAddingProject] = useState(false);
  const totalTasks = Object.values(tasksByProject).reduce((sum, tasks) => sum + tasks.length, 0);

  if (totalTasks === 0 && !dailyFocusTask && searchTerm) {
    return <SearchEmptyState searchTerm={searchTerm} />;
  }
  
  if (totalTasks === 0 && !dailyFocusTask && !searchTerm) {
    return (
        <EmptyState 
            theme={theme}
            context={filter === 'today' ? 'today' : 'default'}
            onActionClick={onFocusAddTask}
        />
    );
  }

  const handleAddProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProjectName.trim()) {
      onAddProject(newProjectName.trim());
      setNewProjectName('');
      setIsAddingProject(false);
    }
  };

  const taskItemProps = {
    onToggle: onToggleTask,
    onDelete: onDeleteTask,
    focusedTaskId,
    onToggleSelection,
    activeTimerTaskId,
    onOpenDetailPanel,
    onOpenContextMenu,
  };

  return (
    <div className="mt-4 space-y-3">
      {dailyFocusTask && (
        <div className="mb-6 animate-slide-in-bottom">
          <TaskItem
            key={dailyFocusTask.id}
            task={dailyFocusTask}
            isSelected={selectedTaskIds.includes(dailyFocusTask.id)}
            isFocus={true}
            isReorderEnabled={false} // Pinned task is not reorderable
            onReorder={(draggedId, droppedOnId) => onReorderTasks(draggedId, droppedOnId, dailyFocusTask.projectId)}
            {...taskItemProps}
          />
        </div>
      )}
      <div className="space-y-6">
      {projects.map(project => {
          const projectTasks = tasksByProject[project.id] || [];
          const completedInProject = projectTasks.filter(t => t.completed).length;

          if (searchTerm && projectTasks.length === 0) {
            return null;
          }
          return (
            <ProjectHeader 
              key={project.id}
              project={project}
              totalTaskCount={projectTasks.length}
              completedTaskCount={completedInProject}
              isReorderEnabled={isReorderEnabled}
              onToggleCollapse={onToggleProjectCollapse}
              onUpdate={onUpdateProject}
              onDelete={onDeleteProject}
              onReorder={onReorderProjects}
              onTaskDrop={(taskId) => onReorderTasks(taskId, '', project.id)}
            >
              {projectTasks.length > 0 ? (
                 <div className="space-y-3 pt-2">
                    {projectTasks.map((task, index) => (
                      <div 
                        key={task.id}
                        className={`task-item-container ${task.completed && !task.recurrence ? 'completed' : ''}`}
                      >
                        <TaskItem
                            task={task}
                            style={{ animationDelay: `${index * 30}ms` }}
                            isSelected={selectedTaskIds.includes(task.id)}
                            isFocus={false}
                            isReorderEnabled={isReorderEnabled}
                            onReorder={(draggedId, droppedOnId) => onReorderTasks(draggedId, droppedOnId, project.id)}
                            {...taskItemProps}
                        />
                      </div>
                    ))}
                </div>
              ) : (
                !searchTerm && (
                    <div className="text-center py-6 text-sm text-muted-foreground">
                        No tasks in this project yet.
                    </div>
                )
              )}
            </ProjectHeader>
          )
      })}
      </div>
       <div className="mt-6">
        {isAddingProject ? (
          <form onSubmit={handleAddProjectSubmit} className="flex items-center gap-2 animate-slide-in-bottom">
            <input
              type="text"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              placeholder="New project name..."
              autoFocus
              className="w-full bg-muted border border-border rounded-md px-3 py-2 text-sm"
              onBlur={() => { if(!newProjectName.trim()) setIsAddingProject(false)}}
            />
            <button type="submit" className="px-3 py-2 bg-primary text-primary-foreground text-sm rounded-md" disabled={!newProjectName.trim()}>Add</button>
            <button type="button" onClick={() => setIsAddingProject(false)} className="px-3 py-2 bg-muted text-muted-foreground text-sm rounded-md">Cancel</button>
          </form>
        ) : (
          <button
            onClick={() => setIsAddingProject(true)}
            className="w-full text-center p-3 rounded-lg text-muted-foreground border-2 border-dashed border-border hover:border-primary hover:text-primary hover:bg-primary/5 transition-colors flex items-center justify-center gap-2"
          >
            <PlusIcon className="h-4 w-4" />
            <span className="text-sm font-medium">Add Project</span>
          </button>
        )}
      </div>
    </div>
  );
});