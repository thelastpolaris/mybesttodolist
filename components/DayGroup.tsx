
import React, { useState } from 'react';
import { DayConfig, Todo, DayId, Tag } from '../types';
import { TodoItem } from './TodoItem';
import { ArrowRightFromLine, Sunrise, Sun, Moon, Layers, Archive, Maximize2, Clock } from 'lucide-react';
import { formatDuration } from '../services/todoService';

interface DayGroupProps {
  dayConfig: DayConfig;
  todos: Todo[];
  tags: Tag[];
  isToday: boolean;
  isFocused?: boolean;
  selectedTodoIds: Set<string>;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleSelection: (id: string) => void;
  onMoveTodos: (todoIds: string[], targetDayId: DayId) => void;
  onMoveAllIncomplete: (fromDayId: DayId, targetDayId: DayId) => void;
  onEdit: (todo: Todo) => void;
  onEnterFocus?: (dayId: DayId) => void;
}

export const DayGroup: React.FC<DayGroupProps> = ({ 
  dayConfig, 
  todos,
  tags, 
  isToday, 
  isFocused = false,
  selectedTodoIds,
  onToggle, 
  onDelete,
  onToggleSelection,
  onMoveTodos,
  onMoveAllIncomplete,
  onEdit,
  onEnterFocus
}) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const isBacklog = dayConfig.id === 'backlog';
  const isWeekend = dayConfig.id === 'sat' || dayConfig.id === 'sun';
  const activeTodos = todos.filter(t => !t.isCompleted);
  const activeTodosCount = activeTodos.length;

  // Calculate Total Duration for active todos
  const totalDurationMins = activeTodos.reduce((acc, todo) => acc + (todo.duration || 0), 0);
  const totalDurationString = formatDuration(totalDurationMins);

  // --- DRAG AND DROP HANDLERS ---

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); 
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const bulkFromDay = e.dataTransfer.getData('bulk-move-from');
    if (bulkFromDay) {
      onMoveAllIncomplete(bulkFromDay as DayId, dayConfig.id);
      return;
    }

    const todoIdsString = e.dataTransfer.getData('todoIds');
    if (todoIdsString) {
      try {
        const todoIds = JSON.parse(todoIdsString);
        if (Array.isArray(todoIds) && todoIds.length > 0) {
          onMoveTodos(todoIds, dayConfig.id);
        }
      } catch (err) {
        console.error("Ошибка парсинга drag data", err);
      }
    }
  };

  const handleBulkDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('bulk-move-from', dayConfig.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  // --- GROUPING LOGIC ---

  const completedTodos = todos.filter(t => t.isCompleted).sort((a, b) => b.createdAt - a.createdAt);

  // Группируем активные задачи
  const groupedTodos: Record<string, Todo[]> = {
    morning: activeTodos.filter(t => t.timeOfDay === 'morning').sort((a, b) => b.createdAt - a.createdAt),
    afternoon: activeTodos.filter(t => t.timeOfDay === 'afternoon').sort((a, b) => b.createdAt - a.createdAt),
    evening: activeTodos.filter(t => t.timeOfDay === 'evening').sort((a, b) => b.createdAt - a.createdAt),
    general: activeTodos.filter(t => !t.timeOfDay).sort((a, b) => b.createdAt - a.createdAt),
  };

  const groupConfig = [
    { id: 'morning', label: 'Утро', icon: Sunrise, color: 'text-amber-500', bg: 'bg-amber-50' },
    { id: 'afternoon', label: 'День', icon: Sun, color: 'text-sky-500', bg: 'bg-sky-50' },
    { id: 'evening', label: 'Вечер', icon: Moon, color: 'text-indigo-500', bg: 'bg-indigo-50' },
    { id: 'general', label: 'Задачи', icon: Layers, color: 'text-slate-400', bg: 'bg-slate-100' },
  ];

  // --- STYLES ---

  const containerBaseClasses = `flex flex-col h-full rounded-2xl transition-all duration-300 border ${isBacklog ? 'p-3' : 'p-4'}`;
  let stateClasses = "";
  
  if (isDragOver) {
    stateClasses = "bg-indigo-50 border-indigo-400 border-dashed ring-4 ring-indigo-100 z-20 transform scale-[1.02]";
  } else if (isToday) {
    stateClasses = "bg-white ring-2 ring-indigo-500 shadow-lg z-10 border-transparent";
  } else if (isBacklog) {
    stateClasses = "bg-slate-50/50 border-2 border-dashed border-slate-300/60 hover:border-slate-400 hover:bg-slate-100/80";
  } else if (isWeekend) {
    stateClasses = "bg-orange-50/50 border-orange-100/50 hover:border-orange-200 hover:bg-orange-50 hover:shadow-md";
  } else {
    stateClasses = "bg-slate-50/50 border-transparent hover:bg-white hover:border-slate-200 hover:shadow-md";
  }

  const titleColorClass = isToday 
    ? 'text-indigo-700' 
    : isBacklog
      ? 'text-slate-500'
      : isWeekend 
        ? 'text-orange-700' 
        : 'text-slate-700';

  const scrollContainerClasses = `flex-1 flex flex-col gap-2 overflow-y-auto pr-1 -mr-1 scrollbar-hide ${
    isFocused 
      ? 'min-h-[400px]' 
      : 'min-h-[120px] max-h-[500px]'
  }`;

  return (
    <div 
      className={`${containerBaseClasses} ${stateClasses}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Header */}
      <div className={`flex items-center justify-between ${isBacklog ? 'mb-3' : 'mb-3 pb-3 border-b border-slate-200/60'}`}>
        <div className="flex flex-col">
          <div className="flex items-baseline gap-2">
            {isBacklog && <Archive className="w-4 h-4 text-slate-400" />}
            <h3 className={`font-bold ${isBacklog ? 'text-sm uppercase tracking-wider' : 'text-2xl md:text-lg'} ${titleColorClass}`}>
              {dayConfig.full}
            </h3>
            {isToday && (
              <span className="text-[10px] uppercase tracking-wider font-bold bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full">
                Сегодня
              </span>
            )}
          </div>
          {/* Total Duration Display */}
          {totalDurationMins > 0 && (
             <div className="flex items-center gap-1 mt-1">
                <Clock className="w-3 h-3 text-slate-400" />
                <span className="text-xs font-medium text-slate-500">{totalDurationString}</span>
             </div>
          )}
        </div>
        
        <div className="flex items-center gap-2 self-start">
          {/* Focus Button */}
          {!isFocused && onEnterFocus && (
            <button 
              onClick={() => onEnterFocus(dayConfig.id)}
              className="p-1.5 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
              title="Фокусировка на этом дне"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          )}

          {activeTodosCount > 0 && (
            <div 
              draggable
              onDragStart={handleBulkDragStart}
              className="cursor-grab active:cursor-grabbing p-1.5 text-slate-300 hover:text-indigo-500 hover:bg-indigo-50 rounded transition-colors"
              title="Потяните, чтобы перенести все активные задачи"
            >
              <ArrowRightFromLine className="w-4 h-4" />
            </div>
          )}

          <span className={`text-xs font-medium px-2 py-1 rounded-md ${isWeekend ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-400'}`}>
            {activeTodosCount}
          </span>
        </div>
      </div>

      <div className={scrollContainerClasses}>
        {todos.length === 0 ? (
          <div className={`text-sm italic py-8 text-center pointer-events-none flex-1 flex items-center justify-center ${isWeekend ? 'text-orange-300' : 'text-slate-300'}`}>
            {isDragOver ? 'Отпустите сюда' : (isBacklog ? 'Бэклог пуст' : (isWeekend ? 'Нет задач на выходной' : 'Задач нет'))}
          </div>
        ) : (
          <>
            {/* Render Active Groups List - Always Vertical */}
            <div className="space-y-3">
              {groupConfig.map(group => {
                const groupTodos = groupedTodos[group.id];
                if (!groupTodos || groupTodos.length === 0) return null;

                const showHeader = (!isBacklog && group.id !== 'general') || isFocused;
                const Icon = group.icon;

                return (
                  <div key={group.id} className="mb-1">
                    {showHeader && (
                      <div className={`flex items-center gap-1.5 mb-2 mt-1 px-1`}>
                        <Icon className={`w-3.5 h-3.5 ${group.color}`} />
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${group.color} opacity-80`}>
                          {group.label}
                        </span>
                      </div>
                    )}
                    <div className="space-y-2">
                      {groupTodos.map(todo => (
                        <TodoItem 
                          key={todo.id} 
                          todo={todo} 
                          tags={tags}
                          isSelected={selectedTodoIds.has(todo.id)}
                          selectedCount={selectedTodoIds.size}
                          allSelectedIds={selectedTodoIds}
                          onToggle={onToggle} 
                          onDelete={onDelete}
                          onToggleSelection={onToggleSelection}
                          onEdit={onEdit}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Render Completed Items */}
            {completedTodos.length > 0 && (
              <div className={`mt-auto ${isBacklog ? 'pt-2 border-t border-slate-100' : 'pt-4 border-t border-slate-100 border-dashed'}`}>
                 {(!isBacklog || isFocused) && (
                   <div className="px-1 mb-3 flex items-center gap-2 opacity-50">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Завершено
                      </span>
                      <div className="h-px bg-slate-200 flex-1"></div>
                   </div>
                 )}
                 <div className="space-y-2 opacity-60">
                  {completedTodos.map(todo => (
                    <TodoItem 
                      key={todo.id} 
                      todo={todo} 
                      tags={tags}
                      isSelected={selectedTodoIds.has(todo.id)}
                      selectedCount={selectedTodoIds.size}
                      allSelectedIds={selectedTodoIds}
                      onToggle={onToggle} 
                      onDelete={onDelete}
                      onToggleSelection={onToggleSelection}
                      onEdit={onEdit}
                    />
                  ))}
                 </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
