
import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Tag as TagIcon, Trash2, CheckSquare, Square, Plus, AlignLeft, Timer } from 'lucide-react';
import { Todo, Tag, WEEK_DAYS, TimeOfDay, TAG_COLORS, Subtask } from '../types';

interface TodoDetailModalProps {
  todo: Todo;
  tags: Tag[];
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedTodo: Todo) => void;
  onDelete: (id: string) => void;
}

export const TodoDetailModal: React.FC<TodoDetailModalProps> = ({ 
  todo, 
  tags, 
  isOpen, 
  onClose, 
  onSave,
  onDelete 
}) => {
  const [text, setText] = useState(todo.text);
  const [dayId, setDayId] = useState(todo.dayId);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay | undefined>(todo.timeOfDay);
  const [tagId, setTagId] = useState<string | undefined>(todo.tagId);
  const [duration, setDuration] = useState<number>(todo.duration || 0);
  const [description, setDescription] = useState(todo.description || '');
  const [subtasks, setSubtasks] = useState<Subtask[]>(todo.subtasks || []);
  const [newSubtaskText, setNewSubtaskText] = useState('');

  // Reset state when todo changes
  useEffect(() => {
    if (isOpen) {
      setText(todo.text);
      setDayId(todo.dayId);
      setTimeOfDay(todo.timeOfDay);
      setTagId(todo.tagId);
      setDuration(todo.duration || 0);
      setDescription(todo.description || '');
      setSubtasks(todo.subtasks || []);
    }
  }, [todo, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave({
      ...todo,
      text,
      dayId,
      timeOfDay,
      tagId,
      duration,
      description,
      subtasks
    });
    onClose();
  };

  const handleDelete = () => {
    if (window.confirm('Удалить эту задачу?')) {
      onDelete(todo.id);
      onClose();
    }
  };

  // Subtasks logic
  const addSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSubtaskText.trim()) {
      setSubtasks([...subtasks, { 
        id: crypto.randomUUID(), 
        text: newSubtaskText.trim(), 
        isCompleted: false 
      }]);
      setNewSubtaskText('');
    }
  };

  const toggleSubtask = (id: string) => {
    setSubtasks(subtasks.map(st => 
      st.id === id ? { ...st, isCompleted: !st.isCompleted } : st
    ));
  };

  const deleteSubtask = (id: string) => {
    setSubtasks(subtasks.filter(st => st.id !== id));
  };

  const subtasksProgress = subtasks.length > 0 
    ? Math.round((subtasks.filter(st => st.isCompleted).length / subtasks.length) * 100) 
    : 0;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
      
      <div className="relative bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-slate-100">
          <div className="flex-1 mr-4">
            <div className="flex items-center gap-2 mb-2 text-xs text-slate-400 font-medium uppercase tracking-wider">
               <span>Редактирование</span>
            </div>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full text-xl sm:text-2xl font-bold text-slate-800 placeholder-slate-300 bg-transparent border-none focus:ring-0 p-0 focus:outline-none"
              placeholder="Название задачи"
            />
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* Controls Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {/* Day Selector */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Calendar className="w-3.5 h-3.5" />
                День
              </label>
              <select
                value={dayId}
                onChange={(e) => setDayId(e.target.value as any)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                {WEEK_DAYS.map(d => (
                  <option key={d.id} value={d.id}>{d.full}</option>
                ))}
              </select>
            </div>

            {/* Time Selector */}
            <div className="space-y-1.5">
               <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Clock className="w-3.5 h-3.5" />
                Время суток
              </label>
              <div className="flex bg-slate-50 p-1 rounded-lg border border-slate-200">
                {[
                  { val: undefined, label: '–' },
                  { val: 'morning', label: 'Утро' },
                  { val: 'afternoon', label: 'День' },
                  { val: 'evening', label: 'Веч' },
                ].map((opt: any) => (
                  <button
                    key={opt.label}
                    onClick={() => setTimeOfDay(opt.val)}
                    className={`flex-1 text-xs font-medium py-1.5 rounded-md transition-all ${timeOfDay === opt.val ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Duration Input */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Timer className="w-3.5 h-3.5" />
                Длительность (мин)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0"
                  step="5"
                  value={duration || ''}
                  onChange={(e) => setDuration(parseInt(e.target.value) || 0)}
                  placeholder="Например: 30"
                  className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
                {/* Quick buttons */}
                <div className="flex gap-1">
                  {[15, 30, 60].map(min => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => setDuration(min)}
                      className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-500 text-xs rounded-md font-medium"
                    >
                      {min}м
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Tag Selector */}
            <div className="space-y-1.5">
               <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <TagIcon className="w-3.5 h-3.5" />
                Тег
              </label>
              <select
                value={tagId || ''}
                onChange={(e) => setTagId(e.target.value || undefined)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="">Нет тега</option>
                {tags.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="mb-8">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-3">
              <AlignLeft className="w-4 h-4 text-slate-400" />
              Описание
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Добавьте заметки или детали..."
              className="w-full min-h-[100px] p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:outline-none resize-y"
            />
          </div>

          {/* Subtasks */}
          <div>
            <div className="flex items-center justify-between mb-3">
               <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <CheckSquare className="w-4 h-4 text-slate-400" />
                Подзадачи
                {subtasks.length > 0 && (
                   <span className="text-xs font-normal text-slate-400 ml-2">
                     {subtasks.filter(s => s.isCompleted).length} из {subtasks.length}
                   </span>
                )}
              </label>
            </div>

            {subtasks.length > 0 && (
              <div className="mb-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${subtasksProgress}%` }}></div>
              </div>
            )}

            <div className="space-y-2 mb-3">
              {subtasks.map(st => (
                <div key={st.id} className="group flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg transition-colors">
                  <button 
                    onClick={() => toggleSubtask(st.id)}
                    className={`flex-shrink-0 ${st.isCompleted ? 'text-indigo-600' : 'text-slate-300 hover:text-indigo-600'}`}
                  >
                    {st.isCompleted ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                  </button>
                  <span className={`flex-1 text-sm ${st.isCompleted ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                    {st.text}
                  </span>
                  <button 
                    onClick={() => deleteSubtask(st.id)}
                    className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={addSubtask} className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-slate-400 ml-2" />
              <input
                type="text"
                value={newSubtaskText}
                onChange={(e) => setNewSubtaskText(e.target.value)}
                placeholder="Добавить подзадачу..."
                className="flex-1 py-2 bg-transparent border-b border-slate-200 focus:border-indigo-500 focus:outline-none text-sm"
              />
            </form>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl flex items-center justify-between">
           <button
             onClick={handleDelete}
             className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors"
           >
             <Trash2 className="w-4 h-4" />
             Удалить
           </button>
           <div className="flex gap-3">
             <button
               onClick={onClose}
               className="px-4 py-2 text-slate-600 hover:bg-slate-200/50 rounded-lg text-sm font-medium transition-colors"
             >
               Отмена
             </button>
             <button
               onClick={handleSave}
               className="px-6 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg text-sm font-medium shadow-sm shadow-indigo-200 transition-all transform active:scale-95"
             >
               Сохранить
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};
