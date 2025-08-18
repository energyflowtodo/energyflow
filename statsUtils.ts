
import { Task, EnergyLevel } from '../App';

export interface StreakInfo {
  count: number;
  status: 'active' | 'frozen' | 'broken';
}

export interface ProductivityStats {
  weeklyActivity: number[];
  streak: StreakInfo;
  energyDistribution: { key: EnergyLevel; label: string; value: number; color: string }[];
  totalCompleted: number;
  completionHistory: boolean[];
  previousWeeklyTotal: number;
  mostProductiveDay: { day: string; count: number } | null;
  yesterdayCompleted: number;
}

const energyInfo: { [key in EnergyLevel]: { label: string; color: string } } = {
  'deep-focus': { label: 'Deep Focus', color: '#3b82f6' },
  'creative': { label: 'Creative', color: '#8b5cf6' },
  'shallow': { label: 'Shallow', color: '#f97316' },
  'recovery': { label: 'Recovery', color: '#22c55e' },
};

export function calculateProductivityStats(allTasks: Task[]): ProductivityStats {
  const completedTasks = allTasks.filter(t => t.completed && t.completedAt);
  
  // 1. Weekly Activity & Previous Week
  const weeklyActivity = Array(7).fill(0);
  let previousWeeklyTotal = 0;
  const todayForWeekly = new Date();
  todayForWeekly.setHours(23, 59, 59, 999);
  
  // Current week
  for (let i = 0; i < 7; i++) {
    const day = new Date(todayForWeekly);
    day.setDate(todayForWeekly.getDate() - i);
    const dayStr = day.toISOString().split('T')[0];
    
    completedTasks.forEach(task => {
      if (task.completedAt?.startsWith(dayStr)) {
        weeklyActivity[6-i]++;
      }
    });
  }
  
  // Previous week
   for (let i = 7; i < 14; i++) {
    const day = new Date(todayForWeekly);
    day.setDate(todayForWeekly.getDate() - i);
    const dayStr = day.toISOString().split('T')[0];
    completedTasks.forEach(task => {
        if (task.completedAt?.startsWith(dayStr)) {
            previousWeeklyTotal++;
        }
    });
  }

  // 2. Streak calculation with freeze logic
  const completionDates = new Set(completedTasks.map(t => t.completedAt!.split('T')[0]));
  
  let streak = 0;
  let status: StreakInfo['status'] = 'broken';
  
  if (completionDates.size > 0) {
    let currentDate = new Date();
    const todayStr = currentDate.toISOString().split('T')[0];
    const yesterdayStr = new Date(currentDate.setDate(currentDate.getDate() - 1)).toISOString().split('T')[0];
    currentDate = new Date(); // reset currentDate

    const completedToday = completionDates.has(todayStr);
    const completedYesterday = completionDates.has(yesterdayStr);

    let dayToCheck = new Date();
    
    if (completedToday) {
        status = 'active';
    } else if (completedYesterday) {
        status = 'frozen';
    } else {
        status = 'broken';
    }
    
    // If not completed today, start counting from yesterday for the streak value.
    if (!completedToday) {
        dayToCheck.setDate(dayToCheck.getDate() - 1);
    }

    // Count backwards from `dayToCheck` (either today or yesterday)
    while (completionDates.has(dayToCheck.toISOString().split('T')[0])) {
      streak++;
      dayToCheck.setDate(dayToCheck.getDate() - 1);
    }
    
    if(streak === 0) status = 'broken';
  }

  // 3. Energy Distribution
  const energyCounts = completedTasks.reduce((acc, task) => {
    acc[task.energy] = (acc[task.energy] || 0) + 1;
    return acc;
  }, {} as { [key in EnergyLevel]?: number });

  const energyDistribution = Object.entries(energyCounts).map(([key, value]) => ({
    key: key as EnergyLevel,
    label: energyInfo[key as EnergyLevel].label,
    value: value || 0,
    color: energyInfo[key as EnergyLevel].color,
  }));

  // 4. Completion History for calendar view (last 14 days)
  const completionHistory: boolean[] = [];
  const todayForHistory = new Date();
  for (let i = 13; i >= 0; i--) {
      const day = new Date(todayForHistory);
      day.setDate(todayForHistory.getDate() - i);
      const dayStr = day.toISOString().split('T')[0];
      completionHistory.push(completionDates.has(dayStr));
  }
  
  // 5. Most Productive Day
  let mostProductiveDay: { day: string; count: number } | null = null;
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayDayIndex = new Date().getDay();
  const maxCompletions = Math.max(...weeklyActivity);

  if (maxCompletions > 0) {
      const mostProductiveDayIndexInWeek = weeklyActivity.lastIndexOf(maxCompletions);
      const dayOfWeekIndex = (todayDayIndex - (6 - mostProductiveDayIndexInWeek) + 7) % 7;
      mostProductiveDay = {
          day: dayNames[dayOfWeekIndex],
          count: maxCompletions,
      };
  }


  return {
    weeklyActivity,
    streak: { count: streak, status },
    energyDistribution,
    totalCompleted: completedTasks.length,
    completionHistory,
    previousWeeklyTotal,
    mostProductiveDay,
    yesterdayCompleted: weeklyActivity[5],
  };
}
