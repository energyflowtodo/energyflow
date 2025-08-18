import React, { useState, useRef, useEffect, useMemo, SVGProps } from 'react';
import { Task, Subtask, RecurrenceRule, Project } from '../App';
import * as Icons from './Icons';
import { RichTextEditor } from './RichTextEditor';
import { DatePicker } from './DatePicker';
import { TagInput } from './TagInput';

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

const TextareaAutosize: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [props.value]);
    return <textarea ref={textareaRef} {...props} />;
};


const SubtaskItem: React.FC<{
  subtask: Subtask;
  parentId: string;
  onToggle: (parentId: string, subtaskId: string) => void;
  onDelete: (parentId: string, subtaskId: string) => void;
  onUpdateText: (parentId: string, subtaskId: string, newText: string) => void;
  onReorder: (parentId: string, draggedId: string, droppedOnId: string) => void;
}> = ({ subtask, parentId, onToggle, onDelete, onUpdateText, onReorder }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(subtask.text);
  const [isDragging, setIsDragging] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    if (text.trim() && text.trim() !== subtask.text) {
      onUpdateText(parentId, subtask.id, text.trim());
    } else {
      setText(subtask.text);
    }
    setIsEditing(false);
  };

  useEffect(() => {
    if (isEditing) inputRef.current?.focus();
  }, [isEditing]);
  
  useEffect(() => {
    setText(subtask.text);
  }, [subtask.text]);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData("subtaskId", subtask.id);
    e.dataTransfer.setData("parentId", parentId);
    e.dataTransfer.effectAllowed = 'move';
    setIsDragging(true);
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.getData("parentId") === parentId) setIsDraggingOver(true);
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const draggedId = e.dataTransfer.getData("subtaskId");
    const draggedParentId = e.dataTransfer.getData("parentId");
    if (draggedId && draggedId !== subtask.id && draggedParentId === parentId) onReorder(parentId, draggedId, subtask.id);
    setIsDraggingOver(false);
  };

  return (
    <div 
        className={`group relative flex items-center gap-3 pl-1 pr-2 py-1.5 rounded-md hover:bg-muted
        ${isDragging ? 'subtask-item-dragging' : ''}
        ${isDraggingOver ? 'subtask-item-drop-indicator' : ''}`}
        draggable onDragStart={handleDragStart} onDragOver={handleDragOver}
        onDragLeave={() => setIsDraggingOver(false)} onDrop={handleDrop} onDragEnd={() => setIsDragging(false)}
    >
      <Icons.GripVerticalIcon className="h-4 w-4 text-muted-foreground/30 cursor-move" />
      <button onClick={() => onToggle(parentId, subtask.id)} className="text-muted-foreground">
        {subtask.completed ? <Icons.CheckCircleIcon className="h-5 w-5 text-deep-focus" /> : <Icons.CircleIcon className="h-5 w-5" />}
      </button>
      {isEditing ? (
        <input
          ref={inputRef} type="text" value={text} onChange={(e) => setText(e.target.value)}
          onBlur={handleSave} onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          className="flex-grow bg-transparent focus:outline-none text-sm"
        />
      ) : (
        <span
          onClick={() => !subtask.completed && setIsEditing(true)}
          className={`flex-grow text-sm ${subtask.completed ? 'line-through text-muted-foreground' : 'text-card-foreground cursor-text'}`}
        >
          {subtask.text}
        </span>
      )}
      <button onClick={() => onDelete(parentId, subtask.id)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-500">
        <Icons.TrashIcon className="h-4 w-4" />
      </button>
    </div>
  );
};

const SidebarSection: React.FC<{ icon: React.ReactNode, title: string, children: React.ReactNode }> = ({ icon, title, children }) => (
    <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">{icon} {title}</h3>
        <div>{children}</div>
    </div>
);


interface TaskDetailPanelProps {
    task: Task | null;
    isOpen: boolean;
    projects: Project[];
    onClose: () => void;
    onToggleTask: (id: string) => void;
    onDeleteTask: (id: string) => void;
    onSaveAsTemplate: (task: Task) => void;
    onUpdateTaskText: (id: string, text: string) => void;
    onUpdateTaskNotes: (id: string, notes: string) => void;
    onSetDueDate: (id: string, dueDate: string | undefined) => void;
    onUpdateTags: (id: string, tags: string[]) => void;
    onSetRecurrence: (id: string, recurrence: RecurrenceRule | undefined) => void;
    onMoveTaskToProject: (id: string, projectId: string) => void;
    onAddSubtask: (parentId: string, text: string) => void;
    onToggleSubtask: (parentId: string, subtaskId: string) => void;
    onDeleteSubtask: (parentId: string, subtaskId: string) => void;
    onUpdateSubtaskText: (parentId: string, subtaskId: string, newText: string) => void;
    onReorderSubtasks: (parentId: string, draggedId: string, droppedOnId: string) => void;
}

export const TaskDetailPanel: React.FC<TaskDetailPanelProps> = ({ task, isOpen, projects, onClose, onToggleTask, onDeleteTask, onSaveAsTemplate, onUpdateTaskText, ...props }) => {
    const [title, setTitle] = useState(task?.text || '');
    const panelRef = useRef<HTMLDivElement>(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const subtaskProgress = useMemo(() => {
        if (!task || !task.subtasks || task.subtasks.length === 0) return null;
        const completed = task.subtasks.filter(st => st.completed).length;
        const total = task.subtasks.length;
        return { completed, total, progress: total > 0 ? (completed/total) * 100 : 0 };
    }, [task]);

    useEffect(() => {
        if (task) {
          setTitle(task.text);
          if (panelRef.current) {
            panelRef.current.scrollTop = 0;
          }
        }
    }, [task]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
          if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
            setIsMenuOpen(false);
          }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
          document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    if (!isOpen || !task) return null;

    const handleTitleSave = () => {
        if (title.trim() && title !== task.text) {
            onUpdateTaskText(task.id, title);
        } else {
            setTitle(task.text);
        }
    };

    const handleDelete = () => {
        onDeleteTask(task.id);
        onClose();
    };
    
    return (
        <>
            <div className="fixed inset-0 bg-black/50 z-40 animate-fade-in" onClick={onClose}></div>
            <div className="fixed top-0 right-0 bottom-0 w-full max-w-2xl bg-background z-50 shadow-2xl animate-slide-in-right flex flex-col">
                <header className="flex items-center justify-between p-3 border-b border-border flex-shrink-0">
                    <button onClick={onClose} className="p-2 text-muted-foreground hover:text-foreground rounded-full">
                        <Icons.XIcon className="h-5 w-5"/>
                    </button>
                    <div className="flex items-center gap-2">
                        <button onClick={() => onToggleTask(task.id)} className="px-4 py-1.5 text-sm font-semibold rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                            {task.completed ? 'Mark as Incomplete' : 'Mark as Done'}
                        </button>
                        <div ref={menuRef} className="relative custom-dropdown">
                            <button onClick={() => setIsMenuOpen(p => !p)} className="p-2 text-muted-foreground hover:text-foreground rounded-full">
                                <Icons.DotsHorizontalIcon className="h-5 w-5"/>
                            </button>
                            <div className={`dropdown-menu context-menu origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-card ring-1 ring-border z-30 ${isMenuOpen ? 'open' : ''}`}>
                                <div className="py-1">
                                    <button onClick={() => { onSaveAsTemplate(task); setIsMenuOpen(false); }} className="w-full text-left block px-4 py-2 text-sm text-card-foreground hover:bg-muted flex items-center gap-2">
                                        <Icons.ClipboardListIcon className="h-4 w-4"/> Save as Template
                                    </button>
                                    <button onClick={() => navigator.clipboard.writeText(`task://${task.id}`)} className="w-full text-left block px-4 py-2 text-sm text-card-foreground hover:bg-muted flex items-center gap-2">
                                        <Icons.LinkIcon className="h-4 w-4"/> Copy Task Link
                                    </button>
                                    <div className="my-1 h-px bg-border"></div>
                                    <button onClick={handleDelete} className="w-full text-left block px-4 py-2 text-sm text-red-500 hover:bg-red-500/10 flex items-center gap-2">
                                        <Icons.TrashIcon className="h-4 w-4"/> Delete Task
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                <div ref={panelRef} className="flex-grow overflow-y-auto">
                    <div className="flex flex-col lg:flex-row">
                        {/* Main Content */}
                        <div className="flex-1 p-6 space-y-8">
                            <div className="flex items-start gap-3">
                                 <button onClick={() => onToggleTask(task.id)} className={`flex-shrink-0 mt-1.5 transition-colors ${task.completed ? 'text-green-500' : 'text-muted-foreground hover:text-foreground'}`}>
                                    {task.completed ? <Icons.CheckCircleIcon className="h-6 w-6"/> : <Icons.CircleIcon className="h-6 w-6"/>}
                                </button>
                                <TextareaAutosize
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    onBlur={handleTitleSave}
                                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleTitleSave(); (e.target as HTMLElement).blur() } }}
                                    className={`text-2xl font-bold w-full bg-transparent focus:outline-none resize-none overflow-hidden leading-tight py-1 ${task.completed ? 'line-through text-muted-foreground' : 'text-card-foreground'}`}
                                    placeholder="Task title..."
                                    rows={1}
                                />
                            </div>
                            
                            {/* Subtasks */}
                            <div className="pl-9 space-y-1">
                                {subtaskProgress && (
                                   <div className="mb-3">
                                       <div className="flex justify-between items-center text-xs text-muted-foreground mb-1">
                                            <span>Subtask Progress</span>
                                            <span>{subtaskProgress.completed}/{subtaskProgress.total}</span>
                                       </div>
                                       <div className="w-full bg-muted rounded-full h-1">
                                            <div className="bg-deep-focus h-1 rounded-full" style={{width: `${subtaskProgress.progress}%`}}></div>
                                       </div>
                                   </div>
                                )}
                                {task.subtasks?.map(st => <SubtaskItem 
                                    key={st.id} 
                                    subtask={st} 
                                    parentId={task.id}
                                    onToggle={props.onToggleSubtask}
                                    onDelete={props.onDeleteSubtask}
                                    onUpdateText={props.onUpdateSubtaskText}
                                    onReorder={props.onReorderSubtasks}
                                />)}
                                 <form onSubmit={(e) => { e.preventDefault(); props.onAddSubtask(task.id, e.currentTarget.subtask.value); e.currentTarget.reset(); }} className="flex items-center gap-2 pt-2">
                                    <input name="subtask" placeholder="Add a step..." className="flex-grow bg-muted border border-transparent focus:border-border rounded-md px-3 py-1.5 text-sm focus:outline-none"/>
                                    <button type="submit" className="p-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"><Icons.PlusIcon className="h-4 w-4"/></button>
                                </form>
                            </div>
                            
                            {/* Notes */}
                            <div>
                                <RichTextEditor key={task.id} initialValue={task.notes || ''} onSave={(notes) => props.onUpdateTaskNotes(task.id, notes)} />
                            </div>
                        </div>

                        {/* Sidebar */}
                        <aside className="w-full lg:w-72 border-t lg:border-t-0 lg:border-l border-border p-6 space-y-6 bg-muted/30">
                           <SidebarSection icon={<Icons.FolderIcon className="h-4 w-4"/>} title="Project">
                                <select
                                    value={task.projectId}
                                    onChange={(e) => props.onMoveTaskToProject(task.id, e.target.value)}
                                    className="bg-background border-border border text-sm rounded-md px-3 py-2 focus:ring-2 focus:ring-ring focus:outline-none w-full"
                                >
                                    {projects.map(p => {
                                        return <option key={p.id} value={p.id}>{p.name}</option>
                                    })}
                                </select>
                            </SidebarSection>

                            <SidebarSection icon={<Icons.CalendarIcon className="h-4 w-4"/>} title="Due Date">
                                <DatePicker 
                                   date={task.dueDate ? new Date(task.dueDate) : null}
                                   onChange={(date) => props.onSetDueDate(task.id, date?.toISOString())}
                                />
                            </SidebarSection>
                            
                            <SidebarSection icon={<Icons.RepeatIcon className="h-4 w-4"/>} title="Recurrence">
                                <select
                                    value={task.recurrence || 'none'}
                                    onChange={(e) => props.onSetRecurrence(task.id, e.target.value === 'none' ? undefined : e.target.value as RecurrenceRule)}
                                    className="bg-background border-border border text-sm rounded-md px-3 py-2 focus:ring-2 focus:ring-ring focus:outline-none w-full"
                                >
                                    <option value="none">None</option>
                                    <option value="daily">Daily</option>
                                    <option value="weekly">Weekly</option>
                                    <option value="monthly">Monthly</option>
                                </select>
                            </SidebarSection>

                            <SidebarSection icon={<Icons.TagIcon className="h-4 w-4"/>} title="Tags">
                                <TagInput
                                   tags={task.tags || []}
                                   onChange={(newTags) => props.onUpdateTags(task.id, newTags)}
                                />
                            </SidebarSection>
                        </aside>
                    </div>
                </div>
            </div>
        </>
    );
};