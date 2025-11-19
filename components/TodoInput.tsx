
import React, { useState, useRef, useEffect } from 'react';
import { Plus, Sunrise, Sun, Moon, Tag as TagIcon, X, Check, Trash2, Archive } from 'lucide-react';
import { DayId, WEEK_DAYS, TimeOfDay, Tag, TAG_COLORS, BACKLOG_CONFIG } from '../types';

interface TodoInputProps {
  onAdd: (text: string, dayId: DayId, timeOfDay?: TimeOfDay, tagId?: string) => void;
  selectedDay: DayId;
  onSelectDay: (day: DayId) => void;
  tags: Tag[];
  onCreateTag: (name: string, color: string) => void;
  onDeleteTag: (tagId: string) => void;
}

export const TodoInput: React.FC<TodoInputProps> = ({ onAdd, selectedDay, onSelectDay, tags, onCreateTag, onDeleteTag }) => {
  const [text, setText] = useState('');
  const [selectedTime, setSelectedTime] = useState<TimeOfDay | undefined>(undefined);
  const [selectedTagId, setSelectedTagId] = useState<string | undefined>(undefined);
  
  // Tag Dropdown State
  const [isTagMenuOpen, setIsTagMenuOpen] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0].name);
  const tagMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (tagMenuRef.current && !tagMenuRef.current.contains(event.target as Node)) {
        setIsTagMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onAdd(text.trim(), selectedDay, selectedTime, selectedTagId);
      setText('');
      // Сбрасываем тег после добавления, или можно оставлять
      // setSelectedTagId(undefined); 
    }
  };

  const handleCreateTag = () => {
    if (newTagName.trim()) {
      onCreateTag(newTagName.trim(), newTagColor);
      setNewTagName('');
      // Можно автоматически выбрать созданный тег, но пока просто очистим
    }
  };

  const getTagColorClass = (colorName: string) => {
     const c = TAG_COLORS.find(tc => tc.name === colorName);
     return c ? c.hex.split(' ')[0] : 'bg-slate-200'; // return just bg class for dots
  };
  
  const getFullTagStyle = (colorName: string) => {
     return TAG_COLORS.find(tc => tc.name === colorName)?.hex || '';
  };

  const timeOptions: { id: TimeOfDay; label: string; icon: React.ElementType, color: string }[] = [
    { id: 'morning', label: 'Утро', icon: Sunrise, color: 'text-amber-500' },
    { id: 'afternoon', label: 'День', icon: Sun, color: 'text-sky-500' },
    { id: 'evening', label: 'Вечер', icon: Moon, color: 'text-indigo-500' },
  ];

  const selectedTag = tags.find(t => t.id === selectedTagId);
  const currentDayFull = selectedDay === 'backlog' ? BACKLOG_CONFIG.full : WEEK_DAYS.find(d => d.id === selectedDay)?.full;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 mb-4 z-40 relative">
      {/* Day Selector */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
        {/* Backlog Button */}
        <button
          type="button"
          onClick={() => onSelectDay('backlog')}
          className={`
            flex-shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1
            ${selectedDay === 'backlog'
              ? 'bg-slate-700 text-white shadow-md' 
              : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
            }
          `}
        >
          <Archive className="w-3.5 h-3.5" />
          {BACKLOG_CONFIG.short}
        </button>

        <div className="w-px h-6 bg-slate-200 mx-1"></div>

        {WEEK_DAYS.map((day) => {
          const isSelected = selectedDay === day.id;
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => onSelectDay(day.id)}
              className={`
                flex-shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                ${isSelected 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }
              `}
            >
              {day.short}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="relative">
        <div className="flex flex-col gap-3">
          <div className="relative">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Добавить задачу в ${currentDayFull?.toLowerCase()}...`}
              className="w-full pl-4 pr-14 py-3 text-slate-700 placeholder-slate-400 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:outline-none transition-all"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className="absolute right-2 top-2 bottom-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-3 rounded-lg transition-colors flex items-center justify-center"
              aria-label="Добавить задачу"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          {/* Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            
            {/* Time Selector */}
            <div className="flex gap-2 items-center overflow-x-auto scrollbar-hide">
              {timeOptions.map((option) => {
                const isSelected = selectedTime === option.id;
                const Icon = option.icon;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedTime(isSelected ? undefined : option.id)}
                    className={`
                      flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all border flex-shrink-0
                      ${isSelected 
                        ? `bg-white border-${option.color.split('-')[1]}-200 ring-1 ring-${option.color.split('-')[1]}-400 ${option.color}`
                        : 'bg-slate-50 border-transparent text-slate-400 hover:bg-slate-100'
                      }
                    `}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="w-px h-6 bg-slate-200 hidden sm:block"></div>

            {/* Tag Selector */}
            <div className="relative" ref={tagMenuRef}>
              <button
                type="button"
                onClick={() => setIsTagMenuOpen(!isTagMenuOpen)}
                className={`
                  flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all border
                  ${selectedTagId
                    ? `ring-1 ring-offset-0 ${getFullTagStyle(selectedTag?.color || 'slate')} border-transparent`
                    : 'bg-slate-50 border-transparent text-slate-400 hover:bg-slate-100'
                  }
                `}
              >
                <TagIcon className="w-3.5 h-3.5" />
                {selectedTag ? selectedTag.name : 'Тег'}
                {selectedTagId && (
                  <span 
                    onClick={(e) => { e.stopPropagation(); setSelectedTagId(undefined); }}
                    className="ml-1 hover:text-red-500"
                  >
                    <X className="w-3 h-3" />
                  </span>
                )}
              </button>

              {/* Tag Dropdown */}
              {isTagMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-100 z-50 p-3 animate-in fade-in zoom-in-95 duration-100">
                  <div className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Выберите тег</div>
                  
                  <div className="space-y-1 max-h-40 overflow-y-auto mb-3 scrollbar-hide">
                    {tags.map(tag => (
                      <div 
                        key={tag.id}
                        className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md group hover:bg-slate-50 ${selectedTagId === tag.id ? 'bg-slate-50' : ''}`}
                      >
                        <button
                          type="button"
                          onClick={() => { setSelectedTagId(tag.id); setIsTagMenuOpen(false); }}
                          className="flex items-center gap-2 flex-1 text-left"
                        >
                          <span className={`w-2 h-2 rounded-full ${getTagColorClass(tag.color)}`}></span>
                          <span className="text-xs font-medium text-slate-700">{tag.name}</span>
                          {selectedTagId === tag.id && <Check className="w-3 h-3 text-indigo-600 ml-auto" />}
                        </button>
                        
                        <button
                          type="button"
                          onClick={(e) => { 
                            e.preventDefault();
                            e.stopPropagation(); 
                            onDeleteTag(tag.id); 
                          }}
                          className="ml-2 text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded transition-colors"
                          title="Удалить тег"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    {tags.length === 0 && <div className="text-xs text-slate-400 italic px-2">Нет тегов</div>}
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <div className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Новый тег</div>
                    <div className="flex gap-2 mb-2">
                      <input 
                        type="text"
                        value={newTagName}
                        onChange={(e) => setNewTagName(e.target.value)}
                        placeholder="Название..."
                        className="flex-1 text-xs px-2 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:border-indigo-500"
                      />
                      <button 
                        type="button"
                        onClick={handleCreateTag}
                        disabled={!newTagName.trim()}
                        className="bg-indigo-600 text-white p-1.5 rounded-md disabled:opacity-50 hover:bg-indigo-700"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {TAG_COLORS.map(c => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setNewTagColor(c.name)}
                          className={`w-4 h-4 rounded-full ${c.hex.split(' ')[0]} ${newTagColor === c.name ? 'ring-2 ring-offset-1 ring-slate-400' : ''}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </form>
    </div>
  );
};
