
import React from 'react';
import { DayId, WEEK_DAYS } from '../types';

interface DayTabsProps {
  selectedDay: DayId;
  onSelectDay: (day: DayId) => void;
  todosCounts: Record<DayId, number>;
}

export const DayTabs: React.FC<DayTabsProps> = ({ selectedDay, onSelectDay, todosCounts }) => {
  return (
    <div className="w-full overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
      <div className="flex sm:justify-between gap-2 min-w-max sm:min-w-0 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
        {WEEK_DAYS.map((day) => {
          const isSelected = selectedDay === day.id;
          const count = todosCounts[day.id] || 0;
          
          return (
            <button
              key={day.id}
              onClick={() => onSelectDay(day.id)}
              className={`
                relative flex flex-col items-center justify-center w-14 h-16 rounded-xl transition-all duration-200
                ${isSelected 
                  ? 'bg-indigo-600 text-white shadow-md scale-105' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600'
                }
              `}
            >
              <span className={`text-xs font-medium mb-1 ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>
                {day.short}
              </span>
              <span className={`text-lg font-bold ${isSelected ? 'text-white' : 'text-slate-700'}`}>
                {/* Для демо можно выводить число месяца, но пока оставим иконку или просто точку если есть дела */}
                {count > 0 ? count : '-'}
              </span>
              
              {count > 0 && !isSelected && (
                <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-indigo-400 rounded-full"></span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
