import React, { useState, useEffect, useMemo } from 'react';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, XIcon } from './Icons';

interface DatePickerProps {
    date: Date | null;
    onChange: (date: Date | null) => void;
}

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const DatePicker: React.FC<DatePickerProps> = ({ date, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [viewDate, setViewDate] = useState(date || new Date());
    const [time, setTime] = useState({
        hour: date ? date.getHours() : new Date().getHours(),
        minute: date ? date.getMinutes() : 0,
    });
    
    useEffect(() => {
        if (date) {
            setViewDate(date);
            setTime({ hour: date.getHours(), minute: date.getMinutes() });
        } else {
            const now = new Date();
            setViewDate(now);
            setTime({ hour: now.getHours(), minute: 0 });
        }
    }, [date]);

    const handleMonthChange = (amount: number) => {
        setViewDate(prev => {
            const newDate = new Date(prev);
            newDate.setMonth(newDate.getMonth() + amount);
            return newDate;
        });
    };

    const handleDateSelect = (day: number) => {
        const newDate = new Date(viewDate);
        newDate.setDate(day);
        newDate.setHours(time.hour, time.minute);
        onChange(newDate);
        setIsOpen(false);
    };

    const handleTimeChange = (type: 'hour' | 'minute', value: number) => {
        const newTime = {...time, [type]: value };
        setTime(newTime);
        if (date) {
            const newDate = new Date(date);
            newDate.setHours(newTime.hour, newTime.minute);
            onChange(newDate);
        }
    }

    const clearDate = (e: React.MouseEvent) => {
        e.stopPropagation();
        onChange(null);
        setIsOpen(false);
    }
    
    const calendar = useMemo(() => {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        let days = [];
        // empty cells for days of week before start
        for (let i = 0; i < firstDayOfMonth; i++) {
            days.push(<div key={`empty-start-${i}`} className="p-1"></div>);
        }

        const today = new Date();
        const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

        for (let day = 1; day <= daysInMonth; day++) {
            const isSelected = date && date.getDate() === day && date.getMonth() === month && date.getFullYear() === year;
            const isToday = isCurrentMonth && today.getDate() === day;
            days.push(
                <button
                    key={day}
                    onClick={() => handleDateSelect(day)}
                    className={`date-picker-day w-9 h-9 flex items-center justify-center rounded-full text-sm transition-colors border border-transparent 
                        ${isSelected ? 'selected' : 'hover:bg-muted'} 
                        ${isToday ? 'today' : ''}`}
                >
                    {day}
                </button>
            );
        }
        return days;
    }, [viewDate, date]);

    return (
        <div className="relative">
            <button onClick={() => setIsOpen(p => !p)} className="flex items-center justify-between w-full bg-muted border-border border text-sm rounded-md px-3 py-2">
                <span>{date ? date.toLocaleString(undefined, { month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Set due date'}</span>
                {date ? 
                    <XIcon onClick={clearDate} className="h-4 w-4 text-muted-foreground hover:text-foreground z-10"/> :
                    <CalendarIcon className="h-4 w-4 text-muted-foreground"/>
                }
            </button>
            {isOpen && (
                <div className="absolute top-full mt-2 left-0 bg-card p-4 rounded-lg shadow-lg border border-border z-20 w-full sm:w-80">
                    <div className="flex items-center justify-between mb-4">
                        <button onClick={() => handleMonthChange(-1)} className="p-1.5 rounded-md hover:bg-muted"><ChevronLeftIcon className="h-5 w-5"/></button>
                        <span className="font-semibold text-sm">{viewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
                        <button onClick={() => handleMonthChange(1)} className="p-1.5 rounded-md hover:bg-muted"><ChevronRightIcon className="h-5 w-5"/></button>
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground mb-2">
                        {weekDays.map(day => <div key={day}>{day}</div>)}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {calendar}
                    </div>
                     <div className="mt-4 pt-4 border-t border-border flex items-center justify-center gap-2">
                        <input 
                            type="number"
                            value={String(time.hour).padStart(2, '0')}
                            onChange={e => handleTimeChange('hour', Math.max(0, Math.min(23, parseInt(e.target.value) || 0)))}
                            className="w-16 bg-muted border border-border rounded-md px-2 py-1 text-center"
                            min="0" max="23"
                        />
                         <span className="font-bold">:</span>
                         <input 
                            type="number"
                            value={String(time.minute).padStart(2, '0')}
                            onChange={e => handleTimeChange('minute', Math.max(0, Math.min(59, parseInt(e.target.value) || 0)))}
                            className="w-16 bg-muted border border-border rounded-md px-2 py-1 text-center"
                            min="0" max="59" step="5"
                        />
                    </div>
                </div>
            )}
        </div>
    );
};
