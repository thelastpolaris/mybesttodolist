
import React, { useState, useEffect, useCallback } from 'react';
import { Todo, DayId, WEEK_DAYS, TimeOfDay, Tag, BACKLOG_CONFIG, DayConfig } from './types';
import { TodoService, getCurrentDayId } from './services/todoService';
import { Header } from './components/Header';
import { TodoInput } from './components/TodoInput';
import { DayGroup } from './components/DayGroup';
import { TagFilter } from './components/TagFilter';
import { TodoDetailModal } from './components/TodoDetailModal';
import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';

const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTodoIds, setSelectedTodoIds] = useState<Set<string>>(new Set());
  
  // Navigation & View State
  const [targetDay, setTargetDay] = useState<DayId>('mon');
  const [focusedDayId, setFocusedDayId] = useState<DayId | null>(null);
  
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  
  // State for modal
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

  const currentDayId = getCurrentDayId();

  // Инициализация
  useEffect(() => {
    const loadedTodos = TodoService.getTodos();
    const loadedTags = TodoService.getTags();
    setTodos(loadedTodos);
    setTags(loadedTags);
    setTargetDay(currentDayId);
    setIsLoaded(true);
  }, []);

  // Сохранение
  useEffect(() => {
    if (isLoaded) {
      TodoService.saveTodos(todos);
    }
  }, [todos, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      TodoService.saveTags(tags);
    }
  }, [tags, isLoaded]);

  // Helpers for navigation
  const getAllDayIds = (): DayId[] => ['backlog', ...WEEK_DAYS.map(d => d.id)];
  
  const navigateDay = useCallback((direction: 'prev' | 'next') => {
    const allDays = getAllDayIds();
    const currentIndex = allDays.indexOf(focusedDayId || targetDay);
    let newIndex;
    
    if (direction === 'prev') {
      newIndex = currentIndex - 1;
      if (newIndex < 0) newIndex = allDays.length - 1;
    } else {
      newIndex = currentIndex + 1;
      if (newIndex >= allDays.length) newIndex = 0;
    }
    
    const newDay = allDays[newIndex];
    setTargetDay(newDay);
    if (focusedDayId) {
      setFocusedDayId(newDay);
    }
  }, [focusedDayId, targetDay]);

  const handleAddTodo = useCallback((text: string, dayId: DayId, timeOfDay?: TimeOfDay, tagId?: string) => {
    const newTodo = TodoService.createTodo(text, dayId, timeOfDay, tagId);
    setTodos((prev) => [newTodo, ...prev]);
  }, []);

  const handleToggleTodo = useCallback((id: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, isCompleted: !todo.isCompleted } : todo
      )
    );
  }, []);

  const handleDeleteTodo = useCallback((id: string) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
    setSelectedTodoIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
  }, []);

  // Редактирование задачи
  const handleEditTodo = useCallback((todo: Todo) => {
    setEditingTodo(todo);
  }, []);

  const handleUpdateTodo = useCallback((updatedTodo: Todo) => {
    setTodos((prev) => prev.map(t => t.id === updatedTodo.id ? updatedTodo : t));
  }, []);

  // Управление тегами
  const handleCreateTag = useCallback((name: string, color: string) => {
    const newTag = TodoService.createTag(name, color);
    setTags(prev => [...prev, newTag]);
  }, []);

  const handleDeleteTag = useCallback((tagId: string) => {
    if (window.confirm('Вы уверены, что хотите удалить этот тег?')) {
      setTags(prev => prev.filter(t => t.id !== tagId));
      // Очищаем тег у задач
      setTodos(prev => prev.map(todo => todo.tagId === tagId ? { ...todo, tagId: undefined } : todo));
      if (activeTagFilter === tagId) setActiveTagFilter(null);
    }
  }, [activeTagFilter]);

  // Управление выделением
  const handleToggleSelection = useCallback((id: string) => {
    setSelectedTodoIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }, []);

  // Перемещение списка задач
  const handleMoveTodos = useCallback((todoIds: string[], targetDayId: DayId) => {
    setTodos((prev) => 
      prev.map((todo) => 
        todoIds.includes(todo.id) ? { ...todo, dayId: targetDayId } : todo
      )
    );
    setSelectedTodoIds(new Set());
  }, []);

  // Массовый перенос
  const handleMoveAllIncomplete = useCallback((fromDayId: DayId, targetDayId: DayId) => {
    if (fromDayId === targetDayId) return;

    setTodos((prev) => 
      prev.map((todo) => {
        if (todo.dayId === fromDayId && !todo.isCompleted) {
          return { ...todo, dayId: targetDayId };
        }
        return todo;
      })
    );
  }, []);

  // Вход в режим фокуса
  const handleEnterFocus = useCallback((dayId: DayId) => {
    setFocusedDayId(dayId);
    setTargetDay(dayId); // Синхронизируем инпут
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleExitFocus = useCallback(() => {
    setFocusedDayId(null);
  }, []);

  // Фильтрация задач для отображения
  const filteredTodos = activeTagFilter 
    ? todos.filter(t => t.tagId === activeTagFilter)
    : todos;

  // Конфигурация текущего сфокусированного дня
  const getDayConfig = (id: DayId): DayConfig => {
    if (id === 'backlog') return BACKLOG_CONFIG;
    return WEEK_DAYS.find(d => d.id === id) || WEEK_DAYS[0];
  };

  // Объединяем бэклог и дни недели для рендеринга сетки
  const gridDays = [BACKLOG_CONFIG, ...WEEK_DAYS];

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 sm:px-6 lg:px-8 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto">
        
        <div className="max-w-3xl mx-auto">
          <Header 
            title={focusedDayId ? "Режим фокуса" : "Календарь Задач"} 
            subtitle={focusedDayId ? "Только одна задача за раз" : "Планируйте свою неделю эффективно"}
          />

          {/* Focus Mode Navigation Bar */}
          {focusedDayId && (
            <div className="flex items-center justify-between mb-4 bg-white p-2 rounded-xl shadow-sm border border-slate-200">
               <button 
                 onClick={handleExitFocus}
                 className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors"
               >
                 <LayoutGrid className="w-4 h-4" />
                 <span className="hidden sm:inline">Ко всем дням</span>
               </button>

               <div className="flex items-center gap-2">
                 <button 
                   onClick={() => navigateDay('prev')}
                   className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors"
                   title="Предыдущий день"
                 >
                   <ChevronLeft className="w-5 h-5" />
                 </button>
                 <span className="text-sm font-bold text-slate-700 w-24 text-center select-none">
                    {getDayConfig(focusedDayId).short}
                 </span>
                 <button 
                   onClick={() => navigateDay('next')}
                   className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors"
                   title="Следующий день"
                 >
                   <ChevronRight className="w-5 h-5" />
                 </button>
               </div>
            </div>
          )}

          <div className={`sticky top-4 z-50 mb-6 ${focusedDayId ? 'opacity-100' : ''}`}>
            <TodoInput 
              onAdd={handleAddTodo} 
              selectedDay={targetDay} 
              onSelectDay={(day) => {
                setTargetDay(day);
                if (focusedDayId) setFocusedDayId(day); // Если кликнули в инпуте, меняем и фокус
              }}
              tags={tags}
              onCreateTag={handleCreateTag}
              onDeleteTag={handleDeleteTag}
            />
          </div>
          
          {!focusedDayId && (
            <TagFilter 
              tags={tags}
              activeTagId={activeTagFilter}
              onSelectTag={setActiveTagFilter}
              // onDeleteTag удален, так как мы убрали эту функцию из фильтра
            />
          )}
        </div>

        {/* FOCUS MODE VIEW */}
        {focusedDayId ? (
           <div className="max-w-3xl mx-auto animate-in fade-in zoom-in-95 duration-300">
              <DayGroup
                dayConfig={getDayConfig(focusedDayId)}
                todos={filteredTodos.filter(t => t.dayId === focusedDayId)}
                tags={tags}
                isToday={focusedDayId === currentDayId}
                isFocused={true}
                selectedTodoIds={selectedTodoIds}
                onToggle={handleToggleTodo}
                onDelete={handleDeleteTodo}
                onToggleSelection={handleToggleSelection}
                onMoveTodos={handleMoveTodos}
                onMoveAllIncomplete={handleMoveAllIncomplete}
                onEdit={handleEditTodo}
                // onEnterFocus не нужен, так как мы уже в фокусе
              />
           </div>
        ) : (
          /* GRID MODE VIEW */
          <div className="animate-in fade-in duration-500">
            {/* Grid Layout - Теперь Бэклог включен в сетку */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-20 items-start">
              {gridDays.map((dayConfig) => (
                <DayGroup
                  key={dayConfig.id}
                  dayConfig={dayConfig}
                  todos={filteredTodos.filter(t => t.dayId === dayConfig.id)}
                  tags={tags}
                  isToday={dayConfig.id === currentDayId}
                  selectedTodoIds={selectedTodoIds}
                  onToggle={handleToggleTodo}
                  onDelete={handleDeleteTodo}
                  onToggleSelection={handleToggleSelection}
                  onMoveTodos={handleMoveTodos}
                  onMoveAllIncomplete={handleMoveAllIncomplete}
                  onEdit={handleEditTodo}
                  onEnterFocus={handleEnterFocus}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingTodo && (
        <TodoDetailModal 
          todo={editingTodo}
          tags={tags}
          isOpen={!!editingTodo}
          onClose={() => setEditingTodo(null)}
          onSave={handleUpdateTodo}
          onDelete={handleDeleteTodo}
        />
      )}
    </div>
  );
};

export default App;
