import React, { useState, useRef, useEffect, useMemo, SVGProps } from 'react';
import { Project } from '../App';
import * as Icons from './Icons';
import { Tooltip } from './Tooltip';
import { ColorPicker } from './ColorPicker';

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

const availableIcons = Object.keys(iconMap);

interface ProjectHeaderProps {
  project: Project;
  totalTaskCount: number;
  completedTaskCount: number;
  children: React.ReactNode;
  isReorderEnabled: boolean;
  onToggleCollapse: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Pick<Project, 'name' | 'icon' | 'color'>>) => void;
  onDelete: (id: string) => void;
  onReorder: (draggedId: string, droppedOnId: string) => void;
  onTaskDrop: (taskId: string) => void;
}

export const ProjectHeader: React.FC<ProjectHeaderProps> = ({
  project,
  totalTaskCount,
  completedTaskCount,
  children,
  isReorderEnabled,
  onToggleCollapse,
  onUpdate,
  onDelete,
  onReorder,
  onTaskDrop
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(project.name);
  const [editedIcon, setEditedIcon] = useState(project.icon);
  const [editedColor, setEditedColor] = useState(project.color);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isTaskDraggingOver, setIsTaskDraggingOver] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const editContainerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const ProjectIcon = useMemo(() => iconMap[project.icon] || Icons.FolderIcon, [project.icon]);
  
  const progress = totalTaskCount > 0 ? (completedTaskCount / totalTaskCount) * 100 : 0;

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
      if (editContainerRef.current && !editContainerRef.current.contains(event.target as Node)) {
        handleSave();
      }
    };

    if (isMenuOpen || isEditing) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen, isEditing, editedName, editedIcon, editedColor]);

  const handleSave = () => {
    if (!isEditing) return;
    const nameChanged = editedName.trim() && editedName.trim() !== project.name;
    const iconChanged = editedIcon !== project.icon;
    const colorChanged = editedColor !== project.color;
    
    if (nameChanged || iconChanged || colorChanged) {
      onUpdate(project.id, { name: editedName, icon: editedIcon, color: editedColor });
    }
    setIsEditing(false);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') {
      setEditedName(project.name);
      setEditedIcon(project.icon);
      setEditedColor(project.color);
      setIsEditing(false);
    }
  }
  
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData("projectId", project.id);
    e.dataTransfer.effectAllowed = 'move';
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes('taskid')) {
        setIsTaskDraggingOver(true);
    } else if (e.dataTransfer.types.includes('projectid')) {
        setIsDraggingOver(true);
    }
  };
  const handleDragLeave = () => {
    setIsDraggingOver(false);
    setIsTaskDraggingOver(false);
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const draggedProjectId = e.dataTransfer.getData("projectId");
    const draggedTaskId = e.dataTransfer.getData("taskId");
    const sourceProjectId = e.dataTransfer.getData("sourceProjectId");
    
    if (wrapperRef.current && draggedProjectId && draggedProjectId !== project.id) {
        onReorder(draggedProjectId, project.id);
    } else if (draggedTaskId && sourceProjectId !== project.id) {
        onTaskDrop(draggedTaskId);
    }
    setIsDraggingOver(false);
    setIsTaskDraggingOver(false);
  };
  const handleDragEnd = () => setIsDragging(false);

  return (
    <div 
        ref={wrapperRef}
        className={`group relative ${isDragging ? 'project-header-dragging' : ''} ${isDraggingOver ? 'project-drop-indicator' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
    >
      <div className={`rounded-lg transition-colors duration-200 border border-border/20 group-hover:border-border/50 ${isTaskDraggingOver ? 'project-task-drop-indicator' : 'bg-card/60'}`}>
        {!isEditing ? (
          <div className="flex items-center justify-between p-2 pl-1">
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                  {isReorderEnabled && (
                    <div
                      draggable
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                      className="cursor-move p-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Icons.GripVerticalIcon className="h-5 w-5 text-muted-foreground/40" />
                    </div>
                  )}
                  <button onClick={() => onToggleCollapse(project.id)} className="flex-shrink-0 p-1" aria-label={project.isCollapsed ? `Expand ${project.name} project` : `Collapse ${project.name} project`}>
                      <Icons.ChevronDownIcon className={`h-5 w-5 text-muted-foreground transition-transform duration-200 ${project.isCollapsed ? '-rotate-90' : 'rotate-0'}`} />
                  </button>
                  <ProjectIcon className="h-5 w-5 flex-shrink-0" style={{ color: project.color }}/>
                  <h2 onDoubleClick={() => project.id !== 'inbox' && setIsEditing(true)} className="font-semibold text-foreground truncate cursor-pointer" title="Double-click to edit">
                      {project.name}
                  </h2>
                  <div className="text-sm font-medium text-muted-foreground bg-muted rounded-full w-7 h-5 flex items-center justify-center ml-1">
                    <span key={totalTaskCount} className="animate-number-flip">{totalTaskCount}</span>
                  </div>
              </div>
              <div className="flex items-center">
                  <div ref={menuRef} className={`relative custom-dropdown ${isMenuOpen ? 'open' : ''}`}>
                      {project.id !== 'inbox' && (
                        <button onClick={() => setIsMenuOpen(p => !p)} className="p-2 text-muted-foreground hover:text-foreground rounded-full" aria-label="Project options">
                            <Icons.DotsHorizontalIcon className="h-5 w-5" />
                        </button>
                      )}
                      <div className="dropdown-menu context-menu origin-top-right absolute right-0 mt-2 w-40 rounded-md shadow-lg bg-card ring-1 ring-border z-20">
                          <div className="py-1">
                              <button onClick={() => { setIsEditing(true); setIsMenuOpen(false); }} className="w-full text-left block px-4 py-2 text-sm text-card-foreground hover:bg-muted flex items-center gap-2">
                                  <Icons.EditIcon className="h-4 w-4" />
                                  Rename
                              </button>
                              <button onClick={() => { onDelete(project.id); setIsMenuOpen(false); }} className="w-full text-left block px-4 py-2 text-sm text-red-500 hover:bg-red-500/10 flex items-center gap-2">
                                  <Icons.TrashIcon className="h-4 w-4" />
                                  Delete
                              </button>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
        ) : (
          <div ref={editContainerRef} className="p-3 bg-card rounded-lg shadow-lg border border-primary/20" onKeyDown={handleKeyDown}>
            <div className="flex items-center gap-3">
              <ProjectIcon className="h-5 w-5 text-muted-foreground flex-shrink-0" style={{ color: editedColor }} />
              <input
                ref={inputRef}
                type="text"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                className="font-semibold text-foreground bg-transparent w-full focus:outline-none"
              />
            </div>
            <div className="mt-3">
                 <h4 className="text-xs font-semibold text-muted-foreground mb-2">Icon</h4>
                <div className="grid grid-cols-6 gap-2">
                {availableIcons.map(iconKey => {
                    const Icon = iconMap[iconKey];
                    return (
                    <button 
                        key={iconKey}
                        onClick={() => setEditedIcon(iconKey)}
                        className={`p-2 rounded-md flex justify-center items-center transition-colors ${editedIcon === iconKey ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'}`}
                    >
                        <Icon className="h-5 w-5" />
                    </button>
                    )
                })}
                </div>
            </div>
            <div className="mt-4">
                <h4 className="text-xs font-semibold text-muted-foreground mb-2">Color</h4>
                <ColorPicker selectedColor={editedColor} onColorSelect={setEditedColor} />
            </div>
          </div>
        )}
        
        {totalTaskCount > 0 && !isEditing && (
            <div className="px-3 pb-2" title={`${Math.round(progress)}% Complete`}>
                <div className="w-full bg-muted rounded-full h-1.5">
                    <div
                        className="bg-gradient-to-r from-deep-focus to-creative rounded-full h-1.5 animate-fill-in"
                        style={{ '--progress-width': `${progress}%` } as React.CSSProperties}
                    ></div>
                </div>
            </div>
        )}

        <div className={`collapsible ${!project.isCollapsed ? 'open' : ''}`}>
            <div className="inner-collapsible">
                <div className="px-2 pb-2">
                    {children}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};