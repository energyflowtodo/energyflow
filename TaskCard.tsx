import React, { useState, SVGProps } from 'react';
import { Task, EnergyLevel, Project } from '../App';
import * as Icons from './Icons';
import { formatDueDate } from '../lib/dateUtils';
import { Tooltip } from './Tooltip';

const energyStyles: { [key in EnergyLevel]: { border: string } } = {
    'deep-focus': { border: 'border-deep-focus' },
    'creative': { border: 'border-creative' },
    'shallow': { border: 'border-shallow' },
    'recovery': { border: 'border-recovery' },
};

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

interface TaskCardProps {
    task: Task;
    project?: Project;
    onOpenDetailPanel: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, project, onOpenDetailPanel }) => {
    const [isDragging, setIsDragging] = useState(false);
    const energyStyle = energyStyles[task.energy];
    const dueDateInfo = task.dueDate ? formatDueDate(task.dueDate) : null;
    const subtaskCount = task.subtasks?.length || 0;
    const completedSubtaskCount = task.subtasks?.filter(st => st.completed).length || 0;
    const ProjectIcon = project ? (iconMap[project.icon] || Icons.FolderIcon) : null;

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
        e.dataTransfer.setData('taskId', task.id);
        e.dataTransfer.effectAllowed = 'move';
        setIsDragging(true);
    };

    const handleDragEnd = () => {
        setIsDragging(false);
    };

    return (
        <div
            draggable
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onClick={() => onOpenDetailPanel(task)}
            className={`task-card p-3 bg-card rounded-lg shadow-sm border-l-4 cursor-pointer hover:shadow-md transition-all ${energyStyle.border} ${isDragging ? 'task-card-dragging' : ''}`}
        >
            {project && ProjectIcon && (
                <div className="task-card-project-context mb-2">
                    {project.color && <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: project.color }}></span>}
                    <ProjectIcon className="h-4 w-4" style={{ color: project.color }} />
                    <span className="truncate">{project.name}</span>
                </div>
            )}
            <p className="font-medium text-card-foreground leading-snug break-words">{task.text}</p>
            {task.tags && task.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {task.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="px-1.5 py-0.5 text-xs rounded bg-muted text-muted-foreground">{tag}</span>
                    ))}
                </div>
            )}
            <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                {dueDateInfo ? (
                    <Tooltip content={new Date(task.dueDate!).toLocaleString()}>
                        <div className={`flex items-center gap-1 ${dueDateInfo.isOverdue ? 'due-date-overdue' : ''}`}>
                            <Icons.CalendarIcon className="h-3.5 w-3.5" />
                            <span>{dueDateInfo.text.split(' at')[0]}</span>
                        </div>
                    </Tooltip>
                ) : <div />}
                <div className="flex items-center gap-3">
                    {task.notes && (
                        <Tooltip content="Has notes">
                            <Icons.MessageSquareIcon className="h-4 w-4" />
                        </Tooltip>
                    )}
                    {subtaskCount > 0 && (
                        <Tooltip content={`${completedSubtaskCount}/${subtaskCount} subtasks complete`}>
                            <div className="flex items-center gap-1">
                                <Icons.ListTodoIcon className="h-4 w-4" />
                                <span>{completedSubtaskCount}/{subtaskCount}</span>
                            </div>
                        </Tooltip>
                    )}
                </div>
            </div>
        </div>
    );
};
