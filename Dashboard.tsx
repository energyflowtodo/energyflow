import React, { useMemo, useState, useEffect } from 'react';
import { Task, Project } from '../App';
import { ProductivityStats } from '../lib/statsUtils';
import * as Icons from './Icons';
import { PieChart } from './PieChart';
import { Tooltip } from './Tooltip';
import { cn } from '../lib/utils';

const AnimatedNumber: React.FC<{ value: number }> = ({ value }) => {
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        let startTimestamp: number | null = null;
        const duration = 800; // Animation duration in ms

        const step = (timestamp: number) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const currentVal = Math.floor(progress * value);
            setDisplayValue(currentVal);
            if (progress < 1) {
                requestAnimationFrame(step);
            }
        };
        requestAnimationFrame(step);
        
        return () => { startTimestamp = null; }
    }, [value]);

    return <>{displayValue}</>;
};

const DashboardCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; className?: string; }> = ({ title, icon, children, className }) => (
    <div className={cn('bg-gradient-to-br from-card to-muted/20 p-6 rounded-2xl shadow-sm flex flex-col border border-border/20 hover:border-border/60 transition-colors duration-300', className)}>
        <div className="flex items-center gap-3 mb-4">
            <div className="text-muted-foreground">{icon}</div>
            <h3 className="font-semibold text-foreground text-lg">{title}</h3>
        </div>
        <div className="flex-grow flex flex-col justify-center">
            {children}
        </div>
    </div>
);


const StatCard: React.FC<{ 
    value: React.ReactNode; 
    label: string; 
    icon: React.ReactNode; 
    subLabel?: string;
    trendValue?: number;
    trendDirection?: 'up' | 'down' | 'neutral';
}> = ({ value, label, icon, subLabel, trendValue, trendDirection }) => {
    const trendIcons = {
        up: <Icons.ArrowUpIcon className="h-5 w-5" />,
        down: <Icons.ArrowDownIcon className="h-5 w-5" />,
        neutral: <Icons.TrendingUpIcon className="h-5 w-5" />,
    };

    let iconContainerClass = 'bg-primary/10 text-primary';
    if(trendDirection) {
        iconContainerClass = trendDirection === 'up' ? 'bg-green-500/10 text-green-500'
            : trendDirection === 'down' ? 'bg-red-500/10 text-red-500'
            : 'bg-muted text-muted-foreground';
    } else if (label === 'Overdue' && value && Number(value) > 0) {
        iconContainerClass = 'bg-red-500/10 text-red-500';
    }

    const displayIcon = trendDirection ? trendIcons[trendDirection] : icon;

    return (
        <div className="dashboard-stat-card">
            <div className={cn('icon-wrapper', iconContainerClass)}>
                {displayIcon}
            </div>
            <div>
                <p className="stat-label">{label}</p>
                 <div className="flex items-baseline gap-x-2">
                    <p className="stat-value">
                       {typeof value === 'number' ? <AnimatedNumber value={value} /> : value}
                    </p>
                    {subLabel && <p className="text-base text-muted-foreground font-medium">{subLabel}</p>}
                </div>
                {trendDirection && trendValue !== undefined && (
                     <div className={cn('stat-trend', trendDirection)}>
                        <span>
                            {trendDirection !== 'neutral' ? `${trendValue.toFixed(0)}% vs prev.` : 'No change'}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
};


const FocusArea: React.FC<{
    dailyFocusTask: Task | null;
    overdueTasks: Task[];
    onOpenDetailPanel: (task: Task) => void;
    onToggleTask: (id: string) => void;
}> = ({ dailyFocusTask, overdueTasks, onOpenDetailPanel, onToggleTask }) => {
    
    const hasPriorities = !!dailyFocusTask || overdueTasks.length > 0;

    if (!hasPriorities) {
        return (
            <div className="flex-grow flex flex-col items-center justify-center text-center p-6 focus-area-all-clear">
                 <div className="all-clear-icon-wrapper">
                    <Icons.PartyPopperIcon className="h-10 w-10 text-primary" />
                </div>
                <h4 className="font-semibold text-xl text-foreground mt-4">All Priorities Clear!</h4>
                <p className="text-muted-foreground max-w-xs mt-1">Excellent work! Enjoy the peace of mind.</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
             {dailyFocusTask && (
                <div>
                    <h4 className="text-sm font-semibold text-muted-foreground mb-2 flex items-center gap-2"><Icons.StarIcon className="h-4 w-4 text-yellow-400 fill-current" /> Daily Focus</h4>
                    <div className="focus-task">
                        <div className="flex items-start gap-4">
                            <button onClick={() => onToggleTask(dailyFocusTask.id)} className="focus-task-checkbox" aria-label={`Complete ${dailyFocusTask.text}`}>
                                <Icons.CheckIcon className="checkmark" />
                            </button>
                            <p className="font-bold text-lg text-foreground flex-1">{dailyFocusTask.text}</p>
                        </div>
                        <div className="flex items-center justify-end gap-4 mt-2">
                            <button onClick={() => onOpenDetailPanel(dailyFocusTask)} className="text-sm font-semibold text-primary hover:underline">View Details</button>
                        </div>
                    </div>
                </div>
            )}
             {dailyFocusTask && overdueTasks.length > 0 && <div className="h-px bg-border my-4" />}
             {overdueTasks.length > 0 && (
                 <div>
                    <h4 className="text-sm font-semibold text-muted-foreground mb-2 flex items-center gap-2"><Icons.AlertTriangleIcon className="h-4 w-4 text-red-500" /> Overdue</h4>
                    <ul className="space-y-1">
                        {overdueTasks.slice(0, 3).map(task => (
                            <li key={task.id} onClick={() => onOpenDetailPanel(task)} className="flex items-center gap-3 p-2 -ml-2 rounded-lg hover:bg-red-500/5 cursor-pointer group">
                                <span className={`h-2.5 w-2.5 rounded-full bg-${task.energy} flex-shrink-0`}></span>
                                <span className="flex-1 truncate text-sm font-medium text-foreground group-hover:text-red-700 dark:group-hover:text-red-400">{task.text}</span>
                                <span className="text-xs text-red-600 dark:text-red-400 font-semibold">
                                    {new Date(task.dueDate!).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    )
}

const StreakInfo: React.FC<{ streak: ProductivityStats['streak'], history: boolean[] }> = ({ streak, history }) => {
    const today = new Date();
    const streakStatusInfo = {
        active: { text: "Active Streak!", color: "text-orange-500" },
        frozen: { text: "Streak Frozen", color: "text-sky-500" },
        broken: { text: "Streak Broken", color: "text-muted-foreground" },
    };
    const status = streakStatusInfo[streak.status];

    return (
        <div className="flex flex-col h-full">
            <div className="flex items-center gap-4">
                <Icons.FlameIcon className={`h-16 w-16 ${status.color} animate-flame-flicker`} />
                <div>
                    <p className="text-6xl font-bold">{streak.count}</p>
                    <p className="text-sm font-semibold">{streak.status === 'active' ? 'Day Streak' : status.text}</p>
                </div>
            </div>
            <div className="streak-calendar mt-auto pt-4">
                {history.map((completed, i) => {
                    const dayDate = new Date();
                    dayDate.setDate(today.getDate() - (13 - i));
                    const isToday = today.getDate() === dayDate.getDate() && today.getMonth() === dayDate.getFullYear() && today.getFullYear() === dayDate.getFullYear();
                    
                    const dayClasses = cn(
                        'day',
                        completed ? 'completed' : 'base',
                        isToday && 'today',
                        streak.status === 'frozen' && isToday && 'frozen'
                    );

                    return (
                        <Tooltip key={i} content={`${completed ? 'Completed' : 'Not completed'} on ${dayDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`}>
                             <div className={dayClasses}>
                                {dayDate.getDate()}
                             </div>
                        </Tooltip>
                    );
                })}
            </div>
        </div>
    );
};

const WeeklyReport: React.FC<{
    weeklyActivity: number[];
    previousWeeklyTotal: number;
}> = ({ weeklyActivity, previousWeeklyTotal }) => {
    const maxVal = Math.max(...weeklyActivity, 1);
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const todayIndex = new Date().getDay();
    const thisWeekTotal = weeklyActivity.reduce((sum, val) => sum + val, 0);

    const trend = previousWeeklyTotal > 0 
        ? ((thisWeekTotal - previousWeeklyTotal) / previousWeeklyTotal) * 100
        : (thisWeekTotal > 0 ? 100 : 0);
    
    const summaryText = trend > 5 
        ? `You're on fire! ${trend.toFixed(0)}% more than last week.`
        : trend < -5
        ? `A bit slower. ${Math.abs(trend).toFixed(0)}% less than last week.`
        : `Steady pace, similar to last week.`;


    return (
        <div className="flex flex-col h-full">
            <div className="h-40 flex items-end justify-between gap-2">
                {weeklyActivity.map((value, i) => {
                    const dayName = days[(todayIndex - (6 - i) + 7) % 7];
                    return (
                        <div key={i} className="weekly-report-bar-group relative flex-1 flex flex-col items-center gap-2 h-full justify-end">
                            <div className="bar-tooltip absolute bottom-full mb-2 w-max whitespace-nowrap px-2 py-1 bg-gray-900 text-white text-xs font-semibold rounded-md shadow-lg z-10">
                                {value} {value === 1 ? 'task' : 'tasks'}
                            </div>
                            <div
                                className="weekly-report-bar w-full bg-primary/20 rounded-t-lg hover:bg-primary transition-colors cursor-pointer animate-grow-up"
                                style={{ height: `${(value / maxVal) * 100}%`, animationDelay: `${i * 50}ms` }}
                            ></div>
                            <span className={`text-xs font-bold ${i === 6 ? 'text-primary' : 'text-muted-foreground'}`}>
                                {dayName}
                            </span>
                        </div>
                    )
                })}
            </div>
            <p className="text-center text-sm text-muted-foreground mt-4">{summaryText}</p>
        </div>
    );
};

const UpcomingTaskListItem: React.FC<{task: Task, onOpenDetailPanel: (task: Task) => void}> = ({ task, onOpenDetailPanel }) => (
    <li onClick={() => onOpenDetailPanel(task)} className="upcoming-task-item flex items-center gap-3 cursor-pointer group">
        <span className={`h-2.5 w-2.5 rounded-full bg-${task.energy} flex-shrink-0`}></span>
        <span className="flex-1 truncate text-sm font-medium text-foreground group-hover:text-primary transition-colors">{task.text}</span>
        <span className="text-xs text-muted-foreground group-hover:text-primary font-semibold">
            {new Date(task.dueDate!).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
        </span>
    </li>
);

const UpcomingTasks: React.FC<{tasks: Task[], onOpenDetailPanel: (task: Task) => void}> = ({ tasks, onOpenDetailPanel }) => {
    
    const { today, upcoming } = useMemo(() => {
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
        
        const allUpcoming = tasks.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) >= startOfToday)
                    .sort((a,b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());

        const todayTasks = allUpcoming.filter(t => new Date(t.dueDate!) <= endOfToday);
        const futureTasks = allUpcoming.filter(t => new Date(t.dueDate!) > endOfToday);
        
        return { today: todayTasks.slice(0, 5), upcoming: futureTasks.slice(0, 5) };
    }, [tasks]);


    if (today.length === 0 && upcoming.length === 0) {
        return (
            <div className="flex-grow flex items-center justify-center text-center">
                 <div className="text-center">
                    <Icons.CheckCircleIcon className="h-10 w-10 text-green-500 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-foreground">No upcoming tasks.</p>
                </div>
            </div>
        );
    }
    return (
        <div className="space-y-4">
            {today.length > 0 && (
                <div>
                    <h4 className="upcoming-tasks-header">Today</h4>
                    <ul className="space-y-1">
                        {today.map(task => <UpcomingTaskListItem key={task.id} task={task} onOpenDetailPanel={onOpenDetailPanel} />)}
                    </ul>
                </div>
            )}
            {upcoming.length > 0 && (
                <div>
                    <h4 className="upcoming-tasks-header">Upcoming</h4>
                    <ul className="space-y-1">
                        {upcoming.map(task => <UpcomingTaskListItem key={task.id} task={task} onOpenDetailPanel={onOpenDetailPanel} />)}
                    </ul>
                </div>
            )}
        </div>
    );
};

const ProjectProgress: React.FC<{ projects: Project[], tasks: Task[] }> = ({ projects, tasks }) => {
    const projectStats = useMemo(() => {
        return projects.map(p => {
            const projectTasks = tasks.filter(t => t.projectId === p.id);
            const completed = projectTasks.filter(t => t.completed).length;
            const total = projectTasks.length;
            const progress = total > 0 ? (completed / total) * 100 : 0;
            return { ...p, total, completed, progress };
        }).filter(p => p.total > 0).sort((a,b) => b.total - a.total).slice(0, 4); // Show top 4 projects
    }, [projects, tasks]);
    
    if (projectStats.length === 0) {
        return (
            <div className="flex-grow flex items-center justify-center text-center">
                <p className="text-sm text-muted-foreground">No tasks in projects yet.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {projectStats.map((p, index) => {
                const ProjectIcon = Icons[(p.icon + 'Icon') as keyof typeof Icons] || Icons.FolderIcon;
                return (
                    <Tooltip key={p.id} content={`${p.completed} / ${p.total} tasks completed`}>
                        <div className="project-progress-item group">
                            <div className="flex items-center justify-between text-sm mb-1.5">
                                <div className="flex items-center gap-2 font-medium text-foreground">
                                    <ProjectIcon className="h-4 w-4" style={{ color: p.color }} />
                                    <span className="truncate">{p.name}</span>
                                </div>
                                <span className="text-muted-foreground">{p.completed}/{p.total}</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-1.5">
                                <div 
                                    className="h-1.5 rounded-full animate-fill-in" 
                                    style={{
                                        '--progress-width': `${p.progress}%`,
                                        backgroundColor: p.color || 'hsl(var(--primary))',
                                        animationDelay: `${index * 100}ms`
                                    } as React.CSSProperties}
                                ></div>
                            </div>
                        </div>
                    </Tooltip>
                );
            })}
        </div>
    );
};

export const Dashboard: React.FC<{
    stats: ProductivityStats;
    tasks: Task[];
    projects: Project[];
    dailyFocusTask: Task | null;
    onOpenDetailPanel: (task: Task) => void;
    onToggleTask: (id: string) => void;
    onOpenReview: () => void;
}> = ({ stats, tasks, projects, dailyFocusTask, onOpenDetailPanel, onToggleTask, onOpenReview }) => {

    const overdueTasks = useMemo(() => {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        return tasks.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) < startOfToday)
                    .sort((a,b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());
    }, [tasks]);

    const allUpcomingTasks = useMemo(() => {
        const now = new Date();
        return tasks.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) >= now)
                    .sort((a,b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());
    }, [tasks]);
    
    const { completedToday, completedYesterday } = useMemo(() => ({
        completedToday: stats.weeklyActivity[6],
        completedYesterday: stats.yesterdayCompleted,
    }), [stats.weeklyActivity, stats.yesterdayCompleted]);

    const todayTrend = useMemo(() => {
        const diff = completedToday - completedYesterday;
        if (diff === 0) return { direction: 'neutral' as const, value: 0 };
        const value = completedYesterday > 0 ? (diff / completedYesterday) * 100 : 100;
        return { direction: diff > 0 ? 'up' as const : 'down' as const, value: Math.abs(value) };
    }, [completedToday, completedYesterday]);

    const weeklyTrend = useMemo(() => {
        const thisWeekTotal = stats.weeklyActivity.reduce((a, b) => a + b, 0);
        const diff = thisWeekTotal - stats.previousWeeklyTotal;
        if (diff === 0) return { direction: 'neutral' as const, value: 0 };
        const value = stats.previousWeeklyTotal > 0 ? (diff / stats.previousWeeklyTotal) * 100 : 100;
        return { direction: diff > 0 ? 'up' as const : 'down' as const, value: Math.abs(value) };
    }, [stats.weeklyActivity, stats.previousWeeklyTotal]);


    return (
        <div className="space-y-6">
             <div className="pb-2">
                <h2 className="text-3xl font-bold text-foreground">Welcome back!</h2>
                <p className="text-muted-foreground">Here's your productivity at a glance.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 animate-slide-in-bottom" style={{animationDelay: '0ms'}}>
                        <StatCard value={completedToday} label="Completed Today" icon={<Icons.CheckCircleIcon className="h-5 w-5"/>} trendDirection={todayTrend.direction} trendValue={todayTrend.value} />
                        <StatCard value={stats.weeklyActivity.reduce((a,b)=>a+b, 0)} label="This Week" icon={<Icons.ListTodoIcon className="h-5 w-5"/>} trendDirection={weeklyTrend.direction} trendValue={weeklyTrend.value} />
                        <StatCard 
                            value={stats.mostProductiveDay ? stats.mostProductiveDay.day : '-'} 
                            label="Busiest Day"
                            subLabel={stats.mostProductiveDay ? `(${stats.mostProductiveDay.count} tasks)` : undefined}
                            icon={<Icons.TrendingUpIcon className="h-5 w-5"/>} 
                        />
                        <StatCard 
                            value={overdueTasks.length} 
                            label="Overdue" 
                            icon={<Icons.AlertTriangleIcon className="h-5 w-5"/>} 
                        />
                    </div>
                    <div className="animate-slide-in-bottom" style={{animationDelay: '150ms'}}>
                        <DashboardCard title="Focus Area" icon={<Icons.StarIcon className="h-6 w-6" />} className="focus-area-card min-h-[220px]">
                            <FocusArea dailyFocusTask={dailyFocusTask} overdueTasks={overdueTasks} onOpenDetailPanel={onOpenDetailPanel} onToggleTask={onToggleTask} />
                        </DashboardCard>
                    </div>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="animate-slide-in-bottom" style={{animationDelay: '200ms'}}>
                            <DashboardCard title="Weekly Report" icon={<Icons.ChartBarIcon className="h-6 w-6" />}>
                                <WeeklyReport weeklyActivity={stats.weeklyActivity} previousWeeklyTotal={stats.previousWeeklyTotal} />
                            </DashboardCard>
                        </div>
                        <div className="animate-slide-in-bottom" style={{animationDelay: '250ms'}}>
                            <DashboardCard title="Project Progress" icon={<Icons.ClipboardListIcon className="h-6 w-6" />}>
                                 <ProjectProgress projects={projects} tasks={tasks} />
                            </DashboardCard>
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="animate-slide-in-bottom" style={{animationDelay: '300ms'}}>
                        <DashboardCard title="Streak" icon={<Icons.FlameIcon className="h-6 w-6" />}>
                             <StreakInfo streak={stats.streak} history={stats.completionHistory} />
                        </DashboardCard>
                    </div>
                    <div className="animate-slide-in-bottom" style={{animationDelay: '350ms'}}>
                        <DashboardCard title="Energy Breakdown" icon={<Icons.PieChartIcon className="h-6 w-6" />}>
                             {stats.energyDistribution.length > 0 ? <PieChart data={stats.energyDistribution} /> : <div className="flex-grow flex items-center justify-center"><p className="text-sm text-muted-foreground">Complete tasks to see your stats.</p></div>}
                        </DashboardCard>
                    </div>
                    <div className="animate-slide-in-bottom" style={{animationDelay: '400ms'}}>
                        <DashboardCard title="On the Horizon" icon={<Icons.CalendarIcon className="h-6 w-6" />}>
                            <UpcomingTasks tasks={allUpcomingTasks} onOpenDetailPanel={onOpenDetailPanel} />
                        </DashboardCard>
                    </div>
                    <div className="animate-slide-in-bottom" style={{animationDelay: '450ms'}}>
                        <DashboardCard title="Review & Plan" icon={<Icons.CalendarCheckIcon className="h-6 w-6" />}>
                             <div className="flex-grow flex flex-col items-center justify-center text-center">
                                <p className="text-muted-foreground mb-4">Look back on your week and prepare for the next.</p>
                                <button onClick={onOpenReview} className="px-4 py-2 text-sm font-semibold rounded-lg bg-primary text-primary-foreground shadow-md hover:bg-primary/90">
                                    Start Weekly Review
                                </button>
                             </div>
                        </DashboardCard>
                    </div>
                </div>
            </div>
        </div>
    );
};