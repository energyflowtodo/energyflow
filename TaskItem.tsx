import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Task, EnergyLevel, RecurrenceRule } from '../App';
import { CircleIcon, CheckCircleIcon, GripVerticalIcon, StarIcon, CalendarIcon, RepeatIcon } from './Icons';
import { Tooltip } from './Tooltip';
import { formatDueDate } from '../lib/dateUtils';

const LinkifiedText: React.FC<{ text: string }> = React.memo(({ text }) => {
  const urlRegex = /(https?:\/\/[^\s<>"]+)/g;
  const parts = text.split(urlRegex);
  return (
    <>
      {parts.map((part, i) => {
        if (part.match(urlRegex)) {
          const displayUrl = part.length > 50 ? part.substring(0, 47) + '...' : part;
          return <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-deep-focus hover:underline" onClick={e => e.stopPropagation()} title={part}>{displayUrl}</a>;
        }
        return part;
      })}
    </>
  );
});

interface TaskItemProps {
  task: Task;
  isFocus: boolean;
  isSelected: boolean;
  isReorderEnabled: boolean;
  focusedTaskId: string | null;
  onToggle: (id: string) => void;
  onToggleSelection: (id: string, isShiftClick: boolean) => void;
  onDelete: (id: string) => void;
  onReorder: (draggedId: string, droppedOnId: string) => void;
  activeTimerTaskId: string | null;
  onOpenDetailPanel: (task: Task) => void;
  onOpenContextMenu: (event: React.MouseEvent, taskId: string) => void;
  style?: React.CSSProperties;
}

const energyStyles: { [key in EnergyLevel]: { border: string, text: string, ring: string, bg: string } } = {
    'deep-focus': { border: 'border-deep-focus', text: 'text-deep-focus', ring: 'ring-deep-focus/50', bg: 'bg-deep-focus'},
    'creative': { border: 'border-creative', text: 'text-creative', ring: 'ring-creative/50', bg: 'bg-creative' },
    'shallow': { border: 'border-shallow', text: 'text-shallow', ring: 'ring-shallow/50', bg: 'bg-shallow' },
    'recovery': { border: 'border-recovery', text: 'text-recovery', ring: 'ring-recovery/50', bg: 'bg-recovery' },
};

export const TaskItem: React.FC<TaskItemProps> = React.memo(({ 
    task, isFocus, isSelected, isReorderEnabled, focusedTaskId, 
    onToggle, onToggleSelection, onReorder, activeTimerTaskId,
    onOpenDetailPanel, onOpenContextMenu, style
}) => {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  const itemRef = useRef<HTMLDivElement>(null);
  
  const energyStyle = energyStyles[task.energy];
  const isThisTaskActiveTimer = activeTimerTaskId === task.id;
  const isKeyboardFocused = focusedTaskId === task.id;
  const dueDateInfo = task.dueDate ? formatDueDate(task.dueDate) : null;
  const subtaskProgress = useMemo(() => {
    if (!task.subtasks || task.subtasks.length === 0) return null;
    const completed = task.subtasks.filter(st => st.completed).length;
    const total = task.subtasks.length;
    return { completed, total };
  }, [task.subtasks]);


  useEffect(() => {
    if (isKeyboardFocused) {
      itemRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isKeyboardFocused]);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
      e.dataTransfer.setData("taskId", task.id);
      e.dataTransfer.setData("sourceProjectId", task.projectId);
      e.dataTransfer.effectAllowed = 'move';
      e.stopPropagation();
      setIsDragging(true);
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDraggingOver(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setIsDraggingOver(false);
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const draggedId = e.dataTransfer.getData("taskId");
      if (draggedId && draggedId !== task.id) onReorder(draggedId, task.id);
      setIsDraggingOver(false);
  };
  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleBodyClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    // Prevent opening detail panel when clicking on interactive elements
    if (target.closest('button, a, input, [data-drag-handle="true"]')) {
      return;
    }
    // Allow selection, but open panel if not a shift-click
    if (e.shiftKey) {
        onToggleSelection(task.id, true);
    } else {
        onOpenDetailPanel(task);
    }
  };
  
  const handleCheckboxClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    // Allow selection with checkbox click
    if(e.shiftKey) {
        onToggleSelection(task.id, true);
    }
    onToggle(task.id);
  }

  return (
    <div
      ref={itemRef}
      style={style}
      onDragOver={isReorderEnabled ? handleDragOver : undefined}
      onDragLeave={isReorderEnabled ? handleDragLeave : undefined}
      onDrop={isReorderEnabled ? handleDrop : undefined}
      onContextMenu={(e) => onOpenContextMenu(e, task.id)}
      className={`group relative transition-all duration-300 animate-slide-in-bottom
        ${isDragging ? 'task-item-dragging' : ''} 
        ${isDraggingOver ? 'task-item-drop-indicator' : ''} 
        ${isThisTaskActiveTimer ? `ring-2 ring-offset-2 ring-offset-background ${energyStyle.ring}` : ''}
        ${isKeyboardFocused ? 'task-item-keyboard-focused' : ''}
        ${isSelected ? 'task-item-selected' : ''}
      `}
    >
      <div
        className={`task-item-body relative flex items-start gap-2 p-3 rounded-lg overflow-hidden transition-all duration-300 cursor-pointer border border-border/10 ${task.completed ? 'bg-card/50' : `bg-card shadow-sm hover:shadow-md hover:border-primary/20 hover:shadow-primary/5 hover:-translate-y-px`}`}
        onClick={handleBodyClick}
      >
        <div className={`absolute top-1/2 -translate-y-1/2 left-0 h-3/4 w-[3px] ${task.completed ? 'bg-transparent' : energyStyle.bg} rounded-r-full transition-colors`}></div>
        
        {isReorderEnabled && (
          <div
            data-drag-handle="true"
            draggable={isReorderEnabled}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            className="cursor-move p-1 -ml-1 mt-0.5"
            onClick={(e) => e.stopPropagation()}
          >
            <GripVerticalIcon className="h-5 w-5 text-muted-foreground/30" />
          </div>
        )}

        <button 
            onClick={handleCheckboxClick} 
            aria-label={`${task.completed ? 'Mark as incomplete' : 'Mark as complete'}: ${task.text}`}
            className={`flex-shrink-0 mt-0.5 transition-colors ${task.completed ? 'text-muted-foreground' : energyStyle.text}`}>
          {task.completed ? <CheckCircleIcon className="h-6 w-6" /> : <CircleIcon className="h-6 w-6 transition-all group-hover:stroke-[2.2px]" />}
        </button>

        <div className="flex-1 min-w-0 pt-0.5">
            <div className="flex items-center gap-2">
                {isFocus && !task.completed && <Tooltip content="Daily Focus"><StarIcon className="h-5 w-5 text-yellow-400 fill-current flex-shrink-0" /></Tooltip>}
                <span className={`break-words ${task.completed ? 'line-through text-muted-foreground' : 'text-card-foreground'}`}>
                  <LinkifiedText text={task.text} />
                </span>
                {subtaskProgress && !task.completed && (
                    <span className="text-xs text-muted-foreground ml-1 flex-shrink-0">
                        ({subtaskProgress.completed}/{subtaskProgress.total})
                    </span>
                )}
            </div>
             {/* Tags, Due Date, and Recurrence */}
            <div className="flex items-center gap-3 mt-2 min-w-0 text-xs text-muted-foreground">
                {dueDateInfo && !task.completed && (
                    <div title={new Date(task.dueDate!).toLocaleString()} className={`flex items-center gap-1.5 ${dueDateInfo.isOverdue ? 'due-date-overdue' : ''}`}>
                        <CalendarIcon className="h-3.5 w-3.5" />
                        <span>{dueDateInfo.text}</span>
                    </div>
                )}
                {task.recurrence && !task.completed && (
                  <Tooltip content={`Repeats ${task.recurrence}`}>
                      <RepeatIcon className="h-3.5 w-3.5" />
                  </Tooltip>
                )}
                {task.tags && task.tags.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                        {task.tags.slice(0, 3).map(tag => (
                            <span key={tag} className="px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground">{tag}</span>
                        ))}
                        {task.tags.length > 3 && (
                            <span className="px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground">+{task.tags.length - 3}</span>
                        )}
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
});