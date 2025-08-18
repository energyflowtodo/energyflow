import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Header } from './components/Header';
import { TaskList } from './components/TaskList';
import { AddTaskForm } from './components/AddTaskForm';
import { useLocalStorage } from './hooks/useLocalStorage';
import { ProgressSummary } from './components/ProgressSummary';
import { ArchiveModal } from './components/ArchiveModal';
import { SearchIcon, XIcon } from './components/Icons';
import { TimerDisplay } from './components/TimerDisplay';
import { SettingsModal } from './components/SettingsModal';
import { DailyFocusModal } from './components/DailyFocusModal';
import { UndoToast } from './components/UndoToast';
import { BulkActionBar } from './components/BulkActionBar';
import { TaskFiltersAndSort, SortOrder } from './components/TaskFiltersAndSort';
import { ConfirmModal } from './components/ConfirmModal';
import { calculateNextDueDate } from './lib/dateUtils';
import { TaskDetailPanel } from './components/TaskDetailPanel';
import { ContextMenu } from './components/ContextMenu';
import { CommandMenu } from './components/CommandMenu';
import { BoardView } from './components/BoardView';
import { SkeletonLoader } from './components/SkeletonLoader';
import { Dashboard } from './components/Dashboard';
import { calculateProductivityStats } from './lib/statsUtils';
import { SaveTemplateModal } from './components/SaveTemplateModal';
import { LandingPage } from './components/LandingPage';
import { ReviewModal } from './components/ReviewModal';
import { FocusView } from './components/FocusView';


export type EnergyLevel = 'deep-focus' | 'creative' | 'shallow' | 'recovery';
export type Theme = 'light' | 'dark' | 'dusk' | 'forest' | 'ocean';
export type RecurrenceRule = 'daily' | 'weekly' | 'monthly';
export type ViewMode = 'list' | 'board';
export type MainView = 'dashboard' | 'list' | 'board';

export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Task {
  id: string;
  projectId: string;
  text: string;
  energy: EnergyLevel;
  completed: boolean;
  createdAt: string;
  notes?: string;
  subtasks?: Subtask[];
  completedAt?: string;
  dueDate?: string;
  tags?: string[];
  recurrence?: RecurrenceRule;
  reminderSent?: boolean;
}

export interface Project {
  id: string;
  name: string;
  icon: string;
  isCollapsed: boolean;
  color?: string;
}

export interface TaskTemplate {
    id: string;
    name: string;
    text: string;
    energy: EnergyLevel;
    projectId: string;
    notes?: string;
    subtasks?: Omit<Subtask, 'id' | 'completed'>[];
    tags?: string[];
}

export interface AppData {
  tasks: Task[];
  archivedTasks: Task[];
  projects: Project[];
  templates: TaskTemplate[];
}

const projectColorPalette = [ '#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef', '#ec4899', '#78716c' ];

const defaultProjects: Project[] = [
  { id: 'inbox', name: 'Inbox', icon: 'inbox', isCollapsed: false, color: '#64748b' },
  { id: 'deep-work', name: 'Deep Work', icon: 'briefcase', isCollapsed: false, color: '#3b82f6' },
];

const defaultTasks: Task[] = [
  { id: 'welcome-1', projectId: 'inbox', text: 'Welcome to EnergyFlow!', energy: 'recovery', completed: false, createdAt: new Date().toISOString(), notes: 'You can add notes to any task by clicking on it to open the detail view.', tags: ['#getting-started'] },
  { id: 'welcome-2', projectId: 'inbox', text: 'Break down big goals with subtasks', energy: 'deep-focus', completed: false, createdAt: new Date().toISOString(), subtasks: [
    { id: 'sub-1', text: 'Click on a task to open details', completed: false },
    { id: 'sub-2', text: 'Add your first step', completed: false },
    { id: 'sub-3', text: 'Complete all steps to finish the main task!', completed: false },
  ]},
  { id: 'welcome-3', projectId: 'inbox', text: 'Click the circle to complete a task', energy: 'shallow', completed: false, createdAt: new Date().toISOString(), dueDate: new Date().toISOString(), recurrence: 'daily' },
  { id: 'welcome-4', projectId: 'inbox', text: 'Press "?" to see all settings & shortcuts', energy: 'creative', completed: true, createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), completedAt: new Date(Date.now() - 86400000).toISOString() }, // completed yesterday
  { id: 'welcome-5', projectId: 'deep-work', text: 'Use the grip handle ⋮⋮ to reorder tasks', energy: 'deep-focus', completed: false, createdAt: new Date().toISOString(), notes: 'Reordering is only available when the "Default" sort is active and search is empty.' },
  { id: 'welcome-6', projectId: 'deep-work', text: 'Right-click a task for more options', energy: 'deep-focus', completed: false, createdAt: new Date().toISOString(), tags: ['#productivity'] },
];

const App: React.FC = () => {
  const [projects, setProjects] = useLocalStorage<Project[]>('energyflow-projects', []);
  const [tasks, setTasks] = useLocalStorage<Task[]>('energyflow-tasks', []);
  const [archivedTasks, setArchivedTasks] = useLocalStorage<Task[]>('energyflow-archived-tasks', []);
  const [templates, setTemplates] = useLocalStorage<TaskTemplate[]>('energyflow-templates', []);
  
  const [filter, setFilter] = useState<EnergyLevel | 'all' | 'today'>('all');
  const [theme, setTheme] = useLocalStorage<Theme>('energyflow-theme', 'light');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isArchiveModalOpen, setArchiveModalOpen] = useState(false);
  const [isSettingsModalOpen, setSettingsModalOpen] = useState(false);
  const [isCommandMenuOpen, setCommandMenuOpen] = useState(false);
  
  const [dailyFocusTaskId, setDailyFocusTaskId] = useLocalStorage<string | null>('energyflow-daily-focus-id', null);
  const [lastFocusDate, setLastFocusDate] = useLocalStorage<string>('energyflow-last-focus-date', '');
  const [isDailyFocusModalOpen, setDailyFocusModalOpen] = useState(false);
  const [isReviewModalOpen, setReviewModalOpen] = useState(false);

  const [taskToUndo, setTaskToUndo] = useState<Task | null>(null);
  const undoTimeoutRef = useRef<number | null>(null);

  const [workDuration, setWorkDuration] = useLocalStorage<number>('energyflow-work-duration', 25 * 60);
  const [breakDuration, setBreakDuration] = useLocalStorage<number>('energyflow-break-duration', 5 * 60);
  const [timerMode, setTimerMode] = useLocalStorage<'work' | 'break' | null>('energyflow-timer-mode', null);
  const [secondsLeft, setSecondsLeft] = useLocalStorage<number>('energyflow-seconds-left', workDuration);
  const [isTimerRunning, setIsTimerRunning] = useLocalStorage<boolean>('energyflow-is-running', false);
  const [activeTimerTaskId, setActiveTimerTaskId] = useLocalStorage<string | null>('energyflow-active-task-id', null);
  const [isFocusMode, setIsFocusMode] = useState(false);

  const [focusedTaskId, setFocusedTaskId] = useState<string | null>(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  
  const [sortOrder, setSortOrder] = useState<SortOrder>('default');
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);
  
  const [selectedTaskForDetail, setSelectedTaskForDetail] = useState<Task | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, taskId: string } | null>(null);

  const [mainView, setMainView] = useLocalStorage<MainView>('energyflow-main-view', 'dashboard');
  
  const [taskToTemplate, setTaskToTemplate] = useState<Task | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [hasEnteredApp, setHasEnteredApp] = useLocalStorage<boolean>('energyflow-has-entered', false);
  const [selectionAnchor, setSelectionAnchor] = useState<string | null>(null);

  // Confirmation Modal State
  const [confirmModalState, setConfirmModalState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm?: () => void;
    confirmText?: string;
    onConfirmDestructive?: () => void;
    confirmDestructiveText?: string;
  }>({
    isOpen: false,
    title: '',
    message: '',
  });


  const audioRef = useRef<HTMLAudioElement>(null);
  const addTaskInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Simulate initial loading
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Data migration for adding projects and icons
    const dataVersion = localStorage.getItem('energyflow-data-version');
    if (dataVersion !== '4') {
        const legacyTasks = tasks;
        if (legacyTasks.length > 0 && projects.length === 0) {
            const inboxProject: Project = { id: 'inbox', name: 'Inbox', icon: 'inbox', isCollapsed: false, color: '#64748b' };
            const migratedTasks = legacyTasks.map(task => ({ ...task, projectId: 'inbox' }));
            setProjects([inboxProject]);
            setTasks(migratedTasks);
        }
        // Add icons and colors to existing projects
        if (projects.length > 0 && (!projects[0].icon || !projects[0].color)) {
            setProjects(projects.map((p, index) => ({
                ...p, 
                icon: p.icon || (p.id === 'inbox' ? 'inbox' : 'folder'),
                color: p.color || projectColorPalette[index % projectColorPalette.length]
            })))
        }
        localStorage.setItem('energyflow-data-version', '4');
    }

    // On first load for a new user, populate with default tasks and projects.
    const isFirstTime = localStorage.getItem('energyflow-first-time-user');
    if (!isFirstTime && tasks.length === 0 && projects.length === 0 && archivedTasks.length === 0) {
      setProjects(defaultProjects);
      setTasks(defaultTasks);
      localStorage.setItem('energyflow-first-time-user', 'false');
    }
  }, []); // Intentionally empty to run only once

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark', 'dusk', 'forest', 'ocean');
    root.classList.add(theme);
  }, [theme]);
  
  useEffect(() => {
    if(!hasEnteredApp) return;
    const today = new Date().toISOString().split('T')[0];
    if (today !== lastFocusDate) {
        setDailyFocusTaskId(null);
        const hasIncompleteTasks = tasks.some(t => !t.completed);
        if (hasIncompleteTasks) {
            setDailyFocusModalOpen(true);
        }
    }
  }, [tasks, lastFocusDate, setDailyFocusTaskId, hasEnteredApp]);
  
  useEffect(() => {
    return () => {
      if (undoTimeoutRef.current) {
        window.clearTimeout(undoTimeoutRef.current);
      }
    };
  }, []);
  
  const showNotification = useCallback((title: string, options: NotificationOptions) => {
    if (!('Notification' in window)) return;
    const doNotify = () => {
        audioRef.current?.play();
        new Notification(title, { ...options, icon: '/logo.png' });
    };
    if (Notification.permission === 'granted') {
        doNotify();
    } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                doNotify();
            }
        });
    }
  }, []);

  useEffect(() => {
    let interval: number | undefined;
    if (isTimerRunning) {
      if (secondsLeft > 0) {
        interval = window.setInterval(() => {
          setSecondsLeft(prev => prev - 1);
        }, 1000);
      } else {
        if (timerMode === 'work') {
          const task = tasks.find(t => t.id === activeTimerTaskId);
          showNotification('Focus session complete!', { body: `Time for a break. You worked on: ${task?.text || ''}` });
          setTimerMode('break');
          setSecondsLeft(breakDuration);
        } else {
          showNotification('Break is over!', { body: 'Time to get back to focus.' });
          setIsTimerRunning(false);
          setTimerMode(null);
          setActiveTimerTaskId(null);
          setIsFocusMode(false);
        }
      }
    }
    return () => window.clearInterval(interval);
  }, [isTimerRunning, secondsLeft, timerMode, breakDuration, setSecondsLeft, setTimerMode, setIsTimerRunning, setActiveTimerTaskId, showNotification, tasks, activeTimerTaskId]);
  
  useEffect(() => {
    const reminderInterval = setInterval(() => {
      const now = new Date();
      const oneMinuteAgo = new Date(now.getTime() - 60000);

      tasks.forEach(task => {
        if (task.dueDate && !task.completed && !task.reminderSent) {
          const dueDate = new Date(task.dueDate);
          if (dueDate > oneMinuteAgo && dueDate <= now) {
            showNotification(`Task Due: ${task.text}`, { body: "This task is now due. Let's get it done!" });
            setTasks(prevTasks =>
              prevTasks.map(t =>
                t.id === task.id ? { ...t, reminderSent: true } : t
              )
            );
          }
        }
      });
    }, 60000); // Check every minute

    return () => clearInterval(reminderInterval);
  }, [tasks, setTasks, showNotification]);
  
  // Reset energy filter if switching to board or dashboard view
  useEffect(() => {
    if ((mainView === 'board' || mainView === 'dashboard') && ['deep-focus', 'creative', 'shallow', 'recovery'].includes(filter)) {
      setFilter('all');
    }
  }, [mainView, filter]);

  const handleOpenDetailPanel = useCallback((task: Task) => {
    setSelectedTaskForDetail(task);
  }, []);

  const handleCloseDetailPanel = useCallback(() => {
    setSelectedTaskForDetail(null);
  }, []);

  const handleOpenContextMenu = useCallback((event: React.MouseEvent, taskId: string) => {
    event.preventDefault();
    setContextMenu({ x: event.clientX, y: event.clientY, taskId });
  }, []);

  const handleCloseContextMenu = useCallback(() => {
    setContextMenu(null);
  }, []);

  useEffect(() => {
    const handleClickOutside = () => {
        handleCloseContextMenu();
    };
    window.addEventListener('click', handleClickOutside);
    return () => {
        window.removeEventListener('click', handleClickOutside);
    };
  }, [handleCloseContextMenu]);

  const handleAddTask = useCallback((text: string, energy: EnergyLevel, tags: string[], projectId: string) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      text,
      energy,
      projectId,
      completed: false,
      createdAt: new Date().toISOString(),
      subtasks: [],
      tags,
    };
    setTasks(prev => [newTask, ...prev]);
  }, [setTasks]);

  const handleFocusAddTask = useCallback(() => {
    addTaskInputRef.current?.focus();
  }, []);

  const handleToggleTask = useCallback((id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const isCompleting = !task.completed;

    if (isCompleting && task.recurrence && task.dueDate) {
        const nextDueDate = calculateNextDueDate(task.dueDate, task.recurrence);
        const nextTask: Task = {
            ...task,
            id: `task-${Date.now()}`,
            completed: false,
            completedAt: undefined,
            dueDate: nextDueDate,
            reminderSent: false,
            subtasks: task.subtasks?.map(st => ({...st, completed: false})),
        };
        const completedOriginalTask = {
            ...task,
            completed: true,
            completedAt: new Date().toISOString()
        };
        setTasks(prev => [...prev.map(t => t.id === id ? completedOriginalTask : t), nextTask]);
    } else {
        setTasks(prev =>
            prev.map(t => {
                if (t.id === id) {
                    const updatedSubtasks = isCompleting
                        ? t.subtasks?.map(st => ({ ...st, completed: true }))
                        : t.subtasks;
                    return {
                        ...t,
                        completed: isCompleting,
                        subtasks: updatedSubtasks,
                        completedAt: isCompleting ? new Date().toISOString() : undefined
                    };
                }
                return t;
            })
        );
    }

    if (isCompleting) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        disableForReducedMotion: true,
      });
    }
  }, [tasks, setTasks]);

  const handleDeleteTask = useCallback((id: string) => {
    handleCloseContextMenu();
    const taskToDelete = tasks.find(task => task.id === id);
    if (!taskToDelete) return;

    if (undoTimeoutRef.current && taskToUndo) {
        window.clearTimeout(undoTimeoutRef.current);
    }
    
    setTaskToUndo(taskToDelete);
    setTasks(prev => prev.filter(t => t.id !== taskToDelete.id)); // Optimistic removal
    setSelectedTaskIds(prev => prev.filter(taskId => taskId !== id));

    if (focusedTaskId === id) {
        setFocusedTaskId(null);
    }
    
    if (selectedTaskForDetail?.id === id) {
        handleCloseDetailPanel();
    }

    undoTimeoutRef.current = window.setTimeout(() => {
        setTaskToUndo(null);
        undoTimeoutRef.current = null;
    }, 5000); // 5 seconds to undo
  }, [tasks, taskToUndo, setTasks, focusedTaskId, selectedTaskForDetail, handleCloseDetailPanel, handleCloseContextMenu]);
  
  const handleUndoDelete = useCallback(() => {
    if (undoTimeoutRef.current && taskToUndo) {
      clearTimeout(undoTimeoutRef.current);
      setTasks(prev => [...prev, taskToUndo]);
    }
    setTaskToUndo(null);
    undoTimeoutRef.current = null;
  }, [taskToUndo, setTasks]);

  const handleUpdateTask = useCallback((id: string, updates: Partial<Task>) => {
    const updateFn = (prev: Task[]) => prev.map(task => 
        task.id === id ? { ...task, ...updates } : task
    );
    setTasks(updateFn);
    // Also update the task in the detail panel if it's open
    setSelectedTaskForDetail(prev => prev && prev.id === id ? { ...prev, ...updates } : prev);
  }, [setTasks]);

  const handleUpdateTaskText = useCallback((id: string, newText: string) => {
    handleUpdateTask(id, { text: newText });
  }, [handleUpdateTask]);
  
  const handleUpdateTaskNotes = useCallback((id: string, notes: string) => {
    handleUpdateTask(id, { notes });
  }, [handleUpdateTask]);
  
  const handleSetDueDate = useCallback((id: string, dueDate: string | undefined) => {
    handleUpdateTask(id, { dueDate, reminderSent: false });
  }, [handleUpdateTask]);
  
  const handleUpdateTags = useCallback((id: string, tags: string[]) => {
    handleUpdateTask(id, { tags });
  }, [handleUpdateTask]);

  const handleSetRecurrence = useCallback((id: string, recurrence: RecurrenceRule | undefined) => {
    handleUpdateTask(id, { recurrence });
  }, [handleUpdateTask]);

  const handleMoveTaskToProject = useCallback((id: string, projectId: string) => {
    handleUpdateTask(id, { projectId });
  }, [handleUpdateTask]);

  const handleUpdateTaskEnergy = useCallback((id: string, energy: EnergyLevel) => {
    handleUpdateTask(id, { energy });
  }, [handleUpdateTask]);
  
  const handleReorderTasks = useCallback((draggedId: string, droppedOnId: string, targetProjectId: string) => {
    setTasks(prev => {
        const draggedIndex = prev.findIndex(t => t.id === draggedId);
        const droppedOnIndex = prev.findIndex(t => t.id === droppedOnId);
        if (draggedIndex === -1) return prev;

        const newTasks = [...prev];
        const [draggedItem] = newTasks.splice(draggedIndex, 1);
        draggedItem.projectId = targetProjectId;

        if (droppedOnId) {
           const finalDropIndex = newTasks.findIndex(t => t.id === droppedOnId);
           newTasks.splice(finalDropIndex, 0, draggedItem);
        } else {
           newTasks.push(draggedItem);
        }
        
        return newTasks;
    });
  }, [setTasks]);

  const handleClearCompleted = useCallback(() => {
    const completedTasks = tasks.filter(task => task.completed && !task.recurrence);
    if (completedTasks.length === 0) return;

    if (window.confirm(`Are you sure you want to archive ${completedTasks.length} completed task(s)?`)) {
        const incompleteTasks = tasks.filter(task => !task.completed || task.recurrence);
        setTasks(incompleteTasks);
        setArchivedTasks(prev => [...completedTasks, ...prev]);
    }
  }, [tasks, setTasks, setArchivedTasks]);

  const handleRestoreTask = useCallback((id: string) => {
      const taskToRestore = archivedTasks.find(t => t.id === id);
      if(taskToRestore) {
          setArchivedTasks(prev => prev.filter(t => t.id !== id));
          setTasks(prev => [{...taskToRestore, projectId: taskToRestore.projectId || 'inbox', completed: false, completedAt: undefined}, ...prev]);
      }
  }, [archivedTasks, setArchivedTasks, setTasks]);

  const handleDeleteArchivedTask = useCallback((id: string) => {
      setArchivedTasks(prev => prev.filter(t => t.id !== id));
  }, [setArchivedTasks]);
  
  const handleTimerToggle = useCallback((id: string) => {
    handleCloseContextMenu();
    if (activeTimerTaskId === id) {
      setIsTimerRunning(!isTimerRunning);
    } else {
      setIsTimerRunning(true);
      setTimerMode('work');
      setSecondsLeft(workDuration);
      setActiveTimerTaskId(id);
    }
  }, [activeTimerTaskId, isTimerRunning, workDuration, setIsTimerRunning, setTimerMode, setSecondsLeft, setActiveTimerTaskId, handleCloseContextMenu]);
  
  const handleTimerStop = useCallback(() => {
    setIsTimerRunning(false);
    setTimerMode(null);
    setActiveTimerTaskId(null);
    setIsFocusMode(false);
  }, [setIsTimerRunning, setTimerMode, setActiveTimerTaskId]);
  
  const handleAddSubtask = useCallback((parentId: string, text: string) => {
    const newSubtask: Subtask = { id: `subtask-${Date.now()}`, text, completed: false };
    const updateFn = (prev: Task[]) => prev.map(task => 
      task.id === parentId 
        ? { ...task, completed: false, subtasks: [...(task.subtasks || []), newSubtask] }
        : task
    );
    setTasks(updateFn);
    setSelectedTaskForDetail(prev => prev && prev.id === parentId ? updateFn([prev])[0] : prev);
  }, [setTasks]);
  
  const handleToggleSubtask = useCallback((parentId: string, subtaskId: string) => {
    const updateFn = (prev: Task[]) => prev.map(task => {
      if (task.id !== parentId) return task;
      
      const updatedSubtasks = task.subtasks?.map(st => 
        st.id === subtaskId ? { ...st, completed: !st.completed } : st
      ) || [];

      const allSubtasksCompleted = updatedSubtasks.every(st => st.completed);
      
      return { 
        ...task, 
        subtasks: updatedSubtasks,
        completed: allSubtasksCompleted,
         completedAt: allSubtasksCompleted ? new Date().toISOString() : undefined
      };
    });
    setTasks(updateFn);
    setSelectedTaskForDetail(prev => prev && prev.id === parentId ? updateFn([prev])[0] : prev);
  }, [setTasks]);
  
  const handleDeleteSubtask = useCallback((parentId: string, subtaskId: string) => {
    const updateFn = (prev: Task[]) => prev.map(task => 
      task.id === parentId 
        ? { ...task, subtasks: task.subtasks?.filter(st => st.id !== subtaskId) }
        : task
    );
    setTasks(updateFn);
    setSelectedTaskForDetail(prev => prev && prev.id === parentId ? updateFn([prev])[0] : prev);
  }, [setTasks]);

  const handleUpdateSubtaskText = useCallback((parentId: string, subtaskId: string, newText: string) => {
    const updateFn = (prev: Task[]) => prev.map(task => 
      task.id === parentId 
        ? { ...task, subtasks: task.subtasks?.map(st => st.id === subtaskId ? {...st, text: newText} : st) }
        : task
    );
    setTasks(updateFn);
    setSelectedTaskForDetail(prev => prev && prev.id === parentId ? updateFn([prev])[0] : prev);
  }, [setTasks]);

  const handleReorderSubtasks = useCallback((parentId: string, draggedId: string, droppedOnId: string) => {
    const updateFn = (prev: Task[]) => prev.map(task => {
        if (task.id !== parentId) return task;
        const subtasks = [...(task.subtasks || [])];
        const draggedIndex = subtasks.findIndex(st => st.id === draggedId);
        const droppedOnIndex = subtasks.findIndex(st => st.id === droppedOnId);
        if (draggedIndex === -1 || droppedOnIndex === -1) return task;
        const [draggedItem] = subtasks.splice(draggedIndex, 1);
        subtasks.splice(droppedOnIndex, 0, draggedItem);
        return { ...task, subtasks };
    });
    setTasks(updateFn);
    setSelectedTaskForDetail(prev => prev && prev.id === parentId ? updateFn([prev])[0] : prev);
  }, [setTasks]);

  const handleExportData = useCallback(() => {
    const data: AppData = { projects, tasks, archivedTasks, templates };
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
    const link = document.createElement('a');
    link.href = jsonString;
    link.download = `energyflow_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  }, [projects, tasks, archivedTasks, templates]);
  
  const handleImportData = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!window.confirm("This will overwrite your current data. Are you sure? It's recommended to export your current data first.")) {
        event.target.value = ''; // Reset file input
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const result = e.target?.result;
            if (typeof result === 'string') {
                const data: AppData = JSON.parse(result);
                if (Array.isArray(data.projects) && Array.isArray(data.tasks)) {
                    setProjects(data.projects);
                    setTasks(data.tasks);
                    setArchivedTasks(data.archivedTasks || []);
                    setTemplates(data.templates || []);
                    setSettingsModalOpen(false);
                } else {
                    alert('Invalid file format. Ensure `projects` and `tasks` arrays exist.');
                }
            }
        } catch (error) {
            alert('Error reading or parsing file.');
            console.error(error);
        } finally {
             event.target.value = ''; 
        }
    };
    reader.readAsText(file);
  }, [setProjects, setTasks, setArchivedTasks, setTemplates]);

  const handleSetDailyFocus = useCallback((taskId: string | null) => {
    setDailyFocusTaskId(taskId);
    setLastFocusDate(new Date().toISOString().split('T')[0]);
    setDailyFocusModalOpen(false);
  }, [setDailyFocusTaskId, setLastFocusDate]);

  // Project Handlers
  const handleAddProject = useCallback((name: string) => {
    if (name.trim()) {
      const colorIndex = projects.length % projectColorPalette.length;
      const newProject: Project = { 
        id: `project-${Date.now()}`, 
        name: name.trim(), 
        icon: 'folder', 
        isCollapsed: false,
        color: projectColorPalette[colorIndex],
      };
      setProjects(prev => [...prev, newProject]);
    }
  }, [setProjects, projects]);

  const handleUpdateProject = useCallback((id: string, updates: Partial<Pick<Project, 'name' | 'icon' | 'color'>>) => {
    setProjects(prev => prev.map(p => {
      if (p.id === id) {
        const newName = updates.name?.trim();
        return { 
            ...p, 
            name: newName && newName.length > 0 ? newName : p.name,
            icon: updates.icon || p.icon,
            color: updates.color || p.color,
        };
      }
      return p;
    }));
  }, [setProjects]);

  const handleDeleteProject = useCallback((id: string) => {
    const projectTasks = tasks.filter(t => t.projectId === id);
    const project = projects.find(p => p.id === id);

    const deleteProjectAndTasks = () => {
      setProjects(prev => prev.filter(p => p.id !== id));
      setTasks(prev => prev.filter(t => t.projectId !== id));
      setArchivedTasks(prev => prev.filter(t => t.projectId !== id));
    };

    const moveTasksToInbox = () => {
        setProjects(prev => prev.filter(p => p.id !== id));
        setTasks(prev => prev.map(t => t.projectId === id ? { ...t, projectId: 'inbox'} : t));
    }

    if (projectTasks.length > 0) {
      setConfirmModalState({
        isOpen: true,
        title: `Delete "${project?.name}"?`,
        message: `This project contains ${projectTasks.length} task(s). You can move them to your 'Inbox' or delete them permanently along with the project.`,
        onConfirm: moveTasksToInbox,
        confirmText: "Move Tasks to Inbox",
        onConfirmDestructive: deleteProjectAndTasks,
        confirmDestructiveText: "Delete Everything",
      });
    } else {
        setProjects(prev => prev.filter(p => p.id !== id));
    }
  }, [tasks, projects, setTasks, setProjects, setArchivedTasks]);
  
  const handleToggleProjectCollapse = useCallback((id: string) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, isCollapsed: !p.isCollapsed } : p));
  }, [setProjects]);

  const handleReorderProjects = useCallback((draggedId: string, droppedOnId: string) => {
    setProjects(prev => {
        const draggedIndex = prev.findIndex(p => p.id === draggedId);
        const droppedOnIndex = prev.findIndex(p => p.id === droppedOnId);
        if (draggedIndex === -1 || droppedOnIndex === -1) return prev;
        const newProjects = [...prev];
        const [draggedItem] = newProjects.splice(draggedIndex, 1);
        newProjects.splice(droppedOnIndex, 0, draggedItem);
        return newProjects;
    });
  }, [setProjects]);

  // Template Handlers
  const handleSaveTaskAsTemplate = useCallback((templateName: string) => {
    if (!taskToTemplate || !templateName.trim()) return;

    const newTemplate: TaskTemplate = {
      id: `template-${Date.now()}`,
      name: templateName.trim(),
      text: taskToTemplate.text,
      energy: taskToTemplate.energy,
      projectId: taskToTemplate.projectId,
      notes: taskToTemplate.notes,
      tags: taskToTemplate.tags,
      subtasks: taskToTemplate.subtasks?.map(({ text }) => ({ text })),
    };
    setTemplates(prev => [...prev, newTemplate]);
    setTaskToTemplate(null);
  }, [taskToTemplate, setTemplates]);
  
  const handleUseTemplate = useCallback((templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (!template) return;
    
    const newTask: Task = {
        id: `task-${Date.now()}`,
        text: template.text,
        energy: template.energy,
        projectId: template.projectId,
        completed: false,
        createdAt: new Date().toISOString(),
        notes: template.notes,
        tags: template.tags,
        subtasks: template.subtasks?.map(st => ({
            id: `subtask-${Date.now()}-${Math.random()}`,
            text: st.text,
            completed: false,
        }))
    };
    setTasks(prev => [newTask, ...prev]);
  }, [templates, setTasks]);
  
  const handleDeleteTemplate = useCallback((templateId: string) => {
    setTemplates(prev => prev.filter(t => t.id !== templateId));
  }, [setTemplates]);

  const uniqueTags = useMemo(() => {
    const allTags = new Set<string>();
    [...tasks, ...archivedTasks].forEach(task => {
        task.tags?.forEach(tag => allTags.add(tag));
    });
    return Array.from(allTags).sort();
  }, [tasks, archivedTasks]);

  // Derived state for filtered and sorted tasks for LIST VIEW
  const { dailyFocusTask, tasksByProject } = useMemo(() => {
    let allTasks = [...tasks];
    
    // 1. Separate Pinned Task
    const focusTask = dailyFocusTaskId ? allTasks.find(t => t.id === dailyFocusTaskId) : null;
    const pinnedTask = focusTask && !focusTask.completed ? focusTask : null;
    let regularTasks = pinnedTask ? allTasks.filter(t => t.id !== pinnedTask.id) : allTasks;
    
    // 2. Apply Filters
    if (filter === 'today') {
        const todayStr = new Date().toISOString().split('T')[0];
        regularTasks = regularTasks.filter(task => {
          if (task.completed) return false;
          if (!task.dueDate) return false;
          // Return true if due date is today or in the past
          return task.dueDate.split('T')[0] <= todayStr;
        });
    } else if (filter !== 'all') {
      regularTasks = regularTasks.filter(task => task.energy === filter);
    }

    if (activeTagFilter) {
      regularTasks = regularTasks.filter(task => task.tags?.includes(activeTagFilter));
    }
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      const stripHtml = (html?: string) => html?.replace(/<[^>]*>?/gm, "") || "";

      regularTasks = regularTasks.filter(task => 
        task.text.toLowerCase().includes(lowerCaseSearchTerm) ||
        stripHtml(task.notes).toLowerCase().includes(lowerCaseSearchTerm) ||
        (task.subtasks && task.subtasks.some(st => st.text.toLowerCase().includes(lowerCaseSearchTerm))) ||
        (task.tags && task.tags.some(tag => tag.toLowerCase().includes(lowerCaseSearchTerm)))
      );
    }
    
    // 3. Apply Sorting
    if (sortOrder !== 'default') {
        regularTasks.sort((a, b) => {
            switch(sortOrder) {
                case 'title-asc': return a.text.localeCompare(b.text);
                case 'created-desc': return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                case 'due-date-asc': {
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
                }
                case 'energy': {
                    const energyOrder: EnergyLevel[] = ['deep-focus', 'creative', 'shallow', 'recovery'];
                    return energyOrder.indexOf(a.energy) - energyOrder.indexOf(b.energy);
                }
                default: return 0;
            }
        });
    }

    // 4. Group by project for List View
    const groupedTasks = regularTasks.reduce((acc, task) => {
        const projectId = task.projectId || 'inbox';
        if (!acc[projectId]) {
            acc[projectId] = [];
        }
        acc[projectId].push(task);
        return acc;
    }, {} as Record<string, Task[]>);

    return { dailyFocusTask: pinnedTask, tasksByProject: groupedTasks };
  }, [tasks, filter, searchTerm, dailyFocusTaskId, sortOrder, activeTagFilter]);

  // Derived state for filtered tasks for BOARD VIEW
  const filteredTasksForBoard = useMemo(() => {
    let allTasks = [...tasks];
    
    // Board view doesn't show completed tasks by default
    allTasks = allTasks.filter(t => !t.completed);
    
    // Apply general filters (Today, Tag, Search) but NOT energy
    if (filter === 'today') {
        const todayStr = new Date().toISOString().split('T')[0];
        allTasks = allTasks.filter(task => {
          if (!task.dueDate) return false;
          return task.dueDate.split('T')[0] <= todayStr;
        });
    }
    // Note: We intentionally DO NOT filter by energy level here, as that's what the columns are for.

    if (activeTagFilter) {
      allTasks = allTasks.filter(task => task.tags?.includes(activeTagFilter));
    }
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      allTasks = allTasks.filter(task => 
        task.text.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }
    
    return allTasks;
  }, [tasks, filter, searchTerm, activeTagFilter]);

  // Reset focus on list change
  useEffect(() => {
    setFocusedTaskId(null);
  }, [filter, searchTerm, sortOrder, activeTagFilter]);

  // Reset selection on filter/search/sort change
  useEffect(() => {
    setSelectedTaskIds([]);
    setSelectionAnchor(null);
  }, [filter, searchTerm, sortOrder, activeTagFilter]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const activeEl = document.activeElement;
    const isTyping = activeEl && (['INPUT', 'TEXTAREA'].includes(activeEl.tagName) || (activeEl as HTMLElement).isContentEditable);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedTaskIds([]);
        setSelectionAnchor(null);
        setConfirmModalState(prev => ({...prev, isOpen: false}));
        handleCloseDetailPanel();
        handleCloseContextMenu();
        setCommandMenuOpen(false);
        setTaskToTemplate(null);
        setIsFocusMode(false);
      }
      
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandMenuOpen(p => !p);
        return;
      }

      if (!isTyping) {
        switch (e.key.toLowerCase()) {
          case 'n': e.preventDefault(); addTaskInputRef.current?.focus(); return;
          case 's': e.preventDefault(); searchInputRef.current?.focus(); return;
          case '?': e.preventDefault(); setSettingsModalOpen(true); return;
        }
      }

       const isModalOpen = isArchiveModalOpen || isSettingsModalOpen || isDailyFocusModalOpen || confirmModalState.isOpen || !!selectedTaskForDetail || isCommandMenuOpen || !!taskToTemplate || isReviewModalOpen;
       if (isTyping || isModalOpen || isFocusMode || mainView === 'board' || mainView === 'dashboard') return;
      
      const visibleTasks = projects.flatMap(p => tasksByProject[p.id] || []);
      if (dailyFocusTask) {
          visibleTasks.unshift(dailyFocusTask);
      }
      if (visibleTasks.length === 0) return;

      const currentFocusIndex = focusedTaskId ? visibleTasks.findIndex(t => t.id === focusedTaskId) : -1;

      switch (e.key) {
        case 'ArrowDown':
        case 'ArrowUp': {
          e.preventDefault();
          const direction = e.key === 'ArrowDown' ? 1 : -1;
          const nextIndex = currentFocusIndex >= 0 ? (currentFocusIndex + direction + visibleTasks.length) % visibleTasks.length : (direction === 1 ? 0 : visibleTasks.length - 1);
          const newFocusedId = visibleTasks[nextIndex].id;
          
          if (e.shiftKey) {
            const anchorId = selectionAnchor || focusedTaskId || newFocusedId;
            if (!selectionAnchor) {
                setSelectionAnchor(anchorId);
            }
            
            const anchorIndex = visibleTasks.findIndex(t => t.id === anchorId);
            const start = Math.min(anchorIndex, nextIndex);
            const end = Math.max(anchorIndex, nextIndex);
            const rangeIds = visibleTasks.slice(start, end + 1).map(t => t.id);
            setSelectedTaskIds(rangeIds);
          } else {
            setSelectionAnchor(null); // Reset anchor on non-shift navigation
            setSelectedTaskIds([]); // Clear selection on non-shift navigation
          }
          setFocusedTaskId(newFocusedId);
          break;
        }
        case 'Enter': {
          if (focusedTaskId) {
            e.preventDefault();
            handleToggleTask(focusedTaskId);
          }
          break;
        }
        case 'Delete':
        case 'Backspace': {
          if (focusedTaskId) {
            e.preventDefault();
            handleDeleteTask(focusedTaskId);
          }
          break;
        }
        case 'e': {
            if (focusedTaskId) {
                e.preventDefault();
                const taskToOpen = tasks.find(t => t.id === focusedTaskId);
                if (taskToOpen) handleOpenDetailPanel(taskToOpen);
            }
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [projects, tasksByProject, dailyFocusTask, focusedTaskId, selectionAnchor, handleToggleTask, handleDeleteTask, isArchiveModalOpen, isSettingsModalOpen, isDailyFocusModalOpen, confirmModalState.isOpen, selectedTaskForDetail, handleOpenDetailPanel, handleCloseDetailPanel, handleCloseContextMenu, isCommandMenuOpen, mainView, tasks, taskToTemplate, isReviewModalOpen, isFocusMode]);

  const completedTasksCount = useMemo(() => tasks.filter(task => task.completed).length, [tasks]);
  
  const activeTimerTask = useMemo(() => {
    if (!activeTimerTaskId) return null;
    return tasks.find(t => t.id === activeTimerTaskId);
  }, [tasks, activeTimerTaskId]);

  const productivityStats = useMemo(() => {
    return calculateProductivityStats([...tasks, ...archivedTasks]);
  }, [tasks, archivedTasks]);

  const isReorderEnabled = filter === 'all' && searchTerm === '' && sortOrder === 'default' && !activeTagFilter;
  
  const handleToggleSelection = useCallback((id: string, isShiftClick: boolean) => {
    setSelectionAnchor(null); // Reset keyboard anchor on mouse interaction
    setSelectedTaskIds(prevSelected => {
        const visibleTasks = projects.flatMap(p => tasksByProject[p.id] || []);
        if (dailyFocusTask) visibleTasks.unshift(dailyFocusTask);
        
        if (isShiftClick) {
            const lastSelectedId = prevSelected.length > 0 ? prevSelected[prevSelected.length-1] : id;
            const lastIndex = visibleTasks.findIndex(t => t.id === lastSelectedId);
            const currentIndex = visibleTasks.findIndex(t => t.id === id);
            
            if (lastIndex !== -1 && currentIndex !== -1) {
                const start = Math.min(lastIndex, currentIndex);
                const end = Math.max(lastIndex, currentIndex);
                const rangeIds = visibleTasks.slice(start, end + 1).map(t => t.id);
                const newSelection = new Set([...prevSelected, ...rangeIds]);
                return Array.from(newSelection);
            }
        }

        const isSelected = prevSelected.includes(id);
        return isSelected ? prevSelected.filter(taskId => taskId !== id) : [...prevSelected, id];
    });
  }, [dailyFocusTask, projects, tasksByProject]);

  const handleBulkDelete = useCallback(() => {
    if (window.confirm(`Are you sure you want to delete ${selectedTaskIds.length} task(s)? This cannot be undone.`)) {
        setTasks(prev => prev.filter(t => !selectedTaskIds.includes(t.id)));
        setSelectedTaskIds([]);
    }
  }, [selectedTaskIds, setTasks]);

  const handleBulkComplete = useCallback((isComplete: boolean) => {
      setTasks(prev => prev.map(task => 
          selectedTaskIds.includes(task.id) 
              ? { ...task, completed: isComplete, completedAt: isComplete ? new Date().toISOString() : undefined } 
              : task
      ));
      setSelectedTaskIds([]);
  }, [selectedTaskIds, setTasks]);
  
  const handleBulkChangeEnergy = useCallback((energy: EnergyLevel) => {
      setTasks(prev => prev.map(task =>
          selectedTaskIds.includes(task.id) ? { ...task, energy } : task
      ));
      setSelectedTaskIds([]);
  }, [selectedTaskIds, setTasks]);
  
  if (isLoading) {
    return <SkeletonLoader />;
  }
  
  if (!hasEnteredApp) {
      return <LandingPage onEnter={() => setHasEnteredApp(true)} />;
  }

  const renderMainView = () => {
    switch(mainView) {
      case 'dashboard':
        return (
          <Dashboard
            stats={productivityStats}
            tasks={tasks}
            projects={projects}
            dailyFocusTask={dailyFocusTask}
            onOpenDetailPanel={handleOpenDetailPanel}
            onToggleTask={handleToggleTask}
            onOpenReview={() => setReviewModalOpen(true)}
          />
        );
      case 'list':
        return (
          <>
            <AddTaskForm 
              onAddTask={handleAddTask} 
              onUseTemplate={handleUseTemplate}
              inputRef={addTaskInputRef} 
              projects={projects}
              templates={templates}
            />
            <div className="mt-6 relative">
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search tasks... (Press 's' to focus)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-10 py-2 bg-card text-card-foreground rounded-lg border border-border shadow-sm focus:ring-2 focus:ring-ring/50 focus:outline-none transition-shadow"
              />
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              {searchTerm && (
                  <button onClick={() => setSearchTerm('')} className="search-clear-btn" aria-label="Clear search">
                      <XIcon className="h-4 w-4" />
                  </button>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <TaskFiltersAndSort
                sortOrder={sortOrder}
                onSortOrderChange={setSortOrder}
                allTags={uniqueTags}
                activeTag={activeTagFilter}
                onTagChange={setActiveTagFilter}
              />
              {activeTagFilter && (
                  <div className="active-filter-badge">
                      <span>Filtering: <strong>{activeTagFilter}</strong></span>
                      <button onClick={() => setActiveTagFilter(null)} aria-label="Clear tag filter">
                          <XIcon className="h-4 w-4" />
                      </button>
                  </div>
              )}
            </div>
            <ProgressSummary 
              filter={filter}
              completed={completedTasksCount} 
              total={tasks.length} 
              onClearCompleted={handleClearCompleted} 
            />
            <TaskList 
              theme={theme}
              filter={filter}
              projects={projects}
              tasksByProject={tasksByProject}
              dailyFocusTask={dailyFocusTask}
              searchTerm={searchTerm}
              isReorderEnabled={isReorderEnabled}
              focusedTaskId={focusedTaskId}
              selectedTaskIds={selectedTaskIds}
              onFocusAddTask={handleFocusAddTask}
              onToggleSelection={handleToggleSelection}
              onToggleTask={handleToggleTask} 
              onDeleteTask={handleDeleteTask}
              onReorderTasks={handleReorderTasks}
              activeTimerTaskId={activeTimerTaskId}
              onAddProject={handleAddProject}
              onUpdateProject={handleUpdateProject}
              onDeleteProject={handleDeleteProject}
              onToggleProjectCollapse={handleToggleProjectCollapse}
              onReorderProjects={handleReorderProjects}
              onOpenDetailPanel={handleOpenDetailPanel}
              onOpenContextMenu={handleOpenContextMenu}
            />
          </>
        );
        case 'board':
          return (
            <>
               <ProgressSummary 
                  filter={filter}
                  completed={completedTasksCount} 
                  total={tasks.length} 
                  onClearCompleted={handleClearCompleted} 
                />
               <BoardView 
                  tasks={filteredTasksForBoard}
                  projects={projects}
                  onUpdateTaskEnergy={handleUpdateTaskEnergy}
                  onOpenDetailPanel={handleOpenDetailPanel}
                  onAddTask={handleAddTask}
               />
            </>
          );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8 flex flex-col transition-colors duration-300">
      <div className="container mx-auto max-w-6xl flex-grow">
        <Header 
          filter={filter} 
          setFilter={setFilter}
          mainView={mainView}
          setMainView={setMainView}
          onOpenArchive={() => setArchiveModalOpen(true)}
          onOpenSettings={() => setSettingsModalOpen(true)}
          onOpenCommandMenu={() => setCommandMenuOpen(true)}
        />
        <main className="mt-8">
          {renderMainView()}
        </main>
      </div>

      
      {mainView !== 'dashboard' && <BulkActionBar 
        selectedCount={selectedTaskIds.length}
        onClearSelection={() => {
            setSelectedTaskIds([]);
            setSelectionAnchor(null);
        }}
        onDelete={handleBulkDelete}
        onComplete={() => handleBulkComplete(true)}
        onChangeEnergy={handleBulkChangeEnergy}
      />}

      <CommandMenu
        isOpen={isCommandMenuOpen}
        onClose={() => setCommandMenuOpen(false)}
        setTheme={setTheme}
        setFilter={setFilter}
        setSettingsModalOpen={setSettingsModalOpen}
        projects={projects}
        tasks={tasks}
        setSearchTerm={setSearchTerm}
        onOpenDetailPanel={handleOpenDetailPanel}
      />
      
      <DailyFocusModal
        isOpen={isDailyFocusModalOpen}
        onSetFocus={handleSetDailyFocus}
        onClose={() => handleSetDailyFocus(null)}
        tasks={tasks.filter(t => !t.completed)}
      />
       <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        tasks={tasks}
        archivedTasks={archivedTasks}
        projects={projects}
        onAddTask={handleAddTask as any}
      />
      <ArchiveModal
        isOpen={isArchiveModalOpen}
        onClose={() => setArchiveModalOpen(false)}
        archivedTasks={archivedTasks}
        onRestoreTask={handleRestoreTask}
        onDeleteTask={handleDeleteArchivedTask}
      />
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        theme={theme}
        setTheme={setTheme}
        onExport={handleExportData}
        onImport={handleImportData}
        workDuration={workDuration / 60}
        setWorkDuration={(mins) => setWorkDuration(mins * 60)}
        breakDuration={breakDuration / 60}
        setBreakDuration={(mins) => setBreakDuration(mins * 60)}
        projects={projects}
        templates={templates}
        onDeleteTemplate={handleDeleteTemplate}
      />
       <SaveTemplateModal
        isOpen={!!taskToTemplate}
        onClose={() => setTaskToTemplate(null)}
        onSave={handleSaveTaskAsTemplate}
      />
      <ConfirmModal
        isOpen={confirmModalState.isOpen}
        title={confirmModalState.title}
        message={confirmModalState.message}
        onConfirm={() => {
          confirmModalState.onConfirm?.();
          setConfirmModalState({ isOpen: false, title: '', message: '' });
        }}
        onCancel={() => setConfirmModalState({ isOpen: false, title: '', message: '' })}
        confirmText={confirmModalState.confirmText || 'Confirm'}
        cancelText="Cancel"
        onConfirmDestructive={confirmModalState.onConfirmDestructive ? () => {
            confirmModalState.onConfirmDestructive?.();
            setConfirmModalState({ isOpen: false, title: '', message: '' });
        } : undefined}
        confirmDestructiveText={confirmModalState.confirmDestructiveText}
      />

      <TaskDetailPanel
        task={selectedTaskForDetail}
        isOpen={!!selectedTaskForDetail}
        onClose={handleCloseDetailPanel}
        onToggleTask={handleToggleTask}
        onDeleteTask={handleDeleteTask}
        onSaveAsTemplate={setTaskToTemplate}
        onUpdateTaskText={handleUpdateTaskText}
        onUpdateTaskNotes={handleUpdateTaskNotes}
        onSetDueDate={handleSetDueDate}
        onUpdateTags={handleUpdateTags}
        onSetRecurrence={handleSetRecurrence}
        onAddSubtask={handleAddSubtask}
        onToggleSubtask={handleToggleSubtask}
        onDeleteSubtask={handleDeleteSubtask}
        onUpdateSubtaskText={handleUpdateSubtaskText}
        onReorderSubtasks={handleReorderSubtasks}
        projects={projects}
        onMoveTaskToProject={handleMoveTaskToProject}
      />

      {contextMenu && (
        <ContextMenu
            x={contextMenu.x}
            y={contextMenu.y}
            onClose={handleCloseContextMenu}
            actions={[
                { label: 'Start Timer', handler: () => handleTimerToggle(contextMenu.taskId) },
                { label: 'Copy Link', handler: () => navigator.clipboard.writeText(`task://${contextMenu.taskId}`) },
                { label: 'Delete Task', handler: () => handleDeleteTask(contextMenu.taskId), isDestructive: true },
            ]}
        />
      )}

      <UndoToast isVisible={!!taskToUndo} onUndo={handleUndoDelete} />

      {activeTimerTask && timerMode && !isFocusMode && (
          <TimerDisplay
              taskText={activeTimerTask.text}
              mode={timerMode}
              secondsLeft={secondsLeft}
              isRunning={isTimerRunning}
              onToggle={() => handleTimerToggle(activeTimerTask.id)}
              onStop={handleTimerStop}
              onEnterFocusMode={() => setIsFocusMode(true)}
              totalSeconds={timerMode === 'work' ? workDuration : breakDuration}
          />
      )}

      {isFocusMode && activeTimerTask && timerMode && (
         <FocusView
            task={activeTimerTask}
            mode={timerMode}
            secondsLeft={secondsLeft}
            onExit={() => setIsFocusMode(false)}
            totalSeconds={timerMode === 'work' ? workDuration : breakDuration}
         />
      )}
      
      <audio ref={audioRef} src="https://assets.mixkit.co/sfx/preview/mixkit-positive-notification-951.mp3" />
    </div>
  );
};

export default App;