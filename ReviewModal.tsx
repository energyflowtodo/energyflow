import React, { useMemo, useState, useEffect } from 'react';
import { Task, Project } from '../App';
import { XIcon, CalendarCheckIcon, ArrowUpIcon } from './Icons';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/Tabs';
import { cn } from '../lib/utils';
import { TaskItem } from './TaskItem';

const ReviewTaskItem: React.FC<{ task: Task }> = ({ task }) => {
  const project = { id: '', name: 'Inbox', icon: 'inbox', isCollapsed: false }; // Dummy project for styling
  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  return (
    <div className="flex items-center gap-3 p-2 rounded-lg bg-card/50">
       <span className={`h-2.5 w-2.5 rounded-full bg-${task.energy} flex-shrink-0`}></span>
       <span className="flex-1 truncate text-sm font-medium text-foreground">{task.text}</span>
       {dueDate && (
            <span className={`text-xs font-semibold ${dueDate < new Date() ? 'text-red-500' : 'text-muted-foreground'}`}>
                {dueDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
       )}
    </div>
  )
}

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  archivedTasks: Task[];
  projects: Project[];
  onAddTask: (text: string, energy: 'shallow', tags: string[], projectId: string) => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({ isOpen, onClose, tasks, archivedTasks, projects, onAddTask }) => {
  const [newPlan, setNewPlan] = useState('');
  const allTasks = useMemo(() => [...tasks, ...archivedTasks], [tasks, archivedTasks]);

  const weeklyStats = useMemo(() => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const completedLastWeek = allTasks.filter(t => t.completed && t.completedAt && new Date(t.completedAt) >= oneWeekAgo);
    const pendingLastWeek = tasks.filter(t => !t.completed && new Date(t.createdAt) >= oneWeekAgo);

    return { completedLastWeek, pendingLastWeek };
  }, [allTasks, tasks]);

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            onClose();
        }
    };
    if(isOpen) {
        window.addEventListener('keydown', handleEsc);
    }
    return () => {
        window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  const handleAddPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPlan.trim()) {
      onAddTask(newPlan.trim(), 'shallow', ['#next-week'], 'inbox');
      setNewPlan('');
    }
  }

  if (!isOpen) return null;

  return (
    <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
    >
        <div 
            className="bg-card rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-2xl m-4 relative transition-all duration-300 flex flex-col animate-modal-in"
            onClick={(e) => e.stopPropagation()}
            style={{maxHeight: '85vh'}}
        >
            <button 
                onClick={onClose} 
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
            >
                <XIcon className="h-6 w-6" />
            </button>
            <div className="text-center">
              <CalendarCheckIcon className="h-12 w-12 text-primary mx-auto mb-3" />
              <h2 className="text-2xl font-bold text-card-foreground">Weekly Review</h2>
              <p className="text-muted-foreground mt-1">
                You completed <strong className="text-foreground">{weeklyStats.completedLastWeek.length}</strong> tasks this past week. Great work!
              </p>
            </div>
            
            <div className="flex-grow overflow-y-auto my-6 -mr-3 pr-3">
              <Tabs defaultValue="accomplishments" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 sticky top-0 z-10 bg-card">
                      <TabsTrigger value="accomplishments">Accomplishments ({weeklyStats.completedLastWeek.length})</TabsTrigger>
                      <TabsTrigger value="pending">Pending ({weeklyStats.pendingLastWeek.length})</TabsTrigger>
                  </TabsList>
                  <TabsContent value="accomplishments" className="mt-4 space-y-2">
                     {weeklyStats.completedLastWeek.length > 0 ? weeklyStats.completedLastWeek.map(task => <ReviewTaskItem key={task.id} task={task} />) : <p className="text-center text-muted-foreground py-8 text-sm">No tasks completed this week.</p>}
                  </TabsContent>
                  <TabsContent value="pending" className="mt-4 space-y-2">
                      {weeklyStats.pendingLastWeek.length > 0 ? weeklyStats.pendingLastWeek.map(task => <ReviewTaskItem key={task.id} task={task} />) : <p className="text-center text-muted-foreground py-8 text-sm">No pending tasks from this week.</p>}
                  </TabsContent>
              </Tabs>
            </div>

            <div className="flex-shrink-0 mt-auto pt-4 border-t border-border">
                <h3 className="text-sm font-semibold text-muted-foreground mb-2">Plan for next week</h3>
                 <form onSubmit={handleAddPlan} className="flex items-center gap-3">
                  <input
                    type="text"
                    value={newPlan}
                    onChange={(e) => setNewPlan(e.target.value)}
                    placeholder="Add a goal or task for next week..."
                    className="flex-grow bg-muted border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <button
                      type="submit"
                      className="flex-shrink-0 bg-primary text-primary-foreground p-2 rounded-full enabled:hover:bg-primary/90 transition-all duration-200 disabled:opacity-50"
                      aria-label="Add Plan"
                      disabled={!newPlan.trim()}
                    >
                      <ArrowUpIcon className="h-5 w-5" />
                    </button>
                </form>
            </div>
        </div>
    </div>
  );
};