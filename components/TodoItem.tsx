
import React from 'react';
import { Trash2, Check, GripVertical, Square, CheckSquare, AlignLeft, ListChecks, Timer } from 'lucide-react';
import { Todo, Tag, TAG_COLORS } from '../types';
import { formatDuration } from '../services/todoService';

interface TodoItemProps {
  todo: Todo;
  tags: Tag[];
  isSelected: boolean;
  selectedCount: number;
  allSelectedIds: Set<string>;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleSelection: (id: string) => void;
  onEdit: (todo: Todo) => void;
}

export const TodoItem: React.FC<TodoItemProps> = ({ 
  todo, 
  tags,
  isSelected,
  selectedCount,
  allSelectedIds,
  onToggle, 
  onDelete,
  onToggleSelection,
  onEdit
}) => {
  
  const handleDragStart = (e: React.DragEvent) => {
    const idsToMove = isSelected ? Array.from(allSelectedIds) : [todo.id];
    e.dataTransfer.setData('todoIds', JSON.stringify(idsToMove));
    e.dataTransfer.effectAllowed = 'move';
  };

  // Find tag info
  const tag = todo.tagId ? tags.find(t => t.id === todo.tagId) : null;
  const tagStyle = tag 
    ? TAG_COLORS.find(c => c.name === tag.color)?.hex || 'bg-slate-100 text-slate-600' 
    : '';

  // Indicators check
  const hasDescription = todo.description && todo.description.trim().length > 0;
  const hasSubtasks = todo.subtasks && todo.subtasks.length > 0;
  const completedSubtasks = todo.subtasks?.filter(s => s.isCompleted).length || 0;
  const totalSubtasks = todo.subtasks?.length || 0;
  const durationString = formatDuration(todo.duration);

  return (
    <div 
      draggable={!todo.isCompleted}
      onDragStart={handleDragStart}
      className={`group flex items-center justify-between p-3 mb-2 rounded-xl shadow-sm border transition-all duration-200 
        ${isSelected 
          ? 'bg-indigo-50 border-indigo-300 ring-1 ring-indigo-300' 
          : todo.isCompleted 
            ? 'border-slate-100 bg-slate-50/50 opacity-75' 
            : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-md'
        }
      `}
    >
      <div className="flex items-start flex-1 min-w-0 gap-3">
        
        {/* Selection Checkbox & Drag Handle */}
        {!todo.isCompleted && (
          <div className="flex items-center -ml-1 gap-1 pt-1">
             {/* Grip */}
            <div className="cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-500">
              <GripVertical className="w-4 h-4" />
            </div>
            
            {/* Selection Checkbox */}
            <button
              onClick={() => onToggleSelection(todo.id)}
              className={`p-0.5 rounded transition-colors ${isSelected ? 'text-indigo-600' : 'text-slate-300 hover:text-slate-500'}`}
              title="Выбрать для перемещения"
            >
              {isSelected ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
            </button>
          </div>
        )}

        {/* Completion Toggle */}
        <button
          onClick={() => onToggle(todo.id)}
          className={`flex-shrink-0 w-5 h-5 mt-1 rounded-full border-2 flex items-center justify-center transition-colors ml-1 ${
            todo.isCompleted
              ? 'bg-green-500 border-green-500 text-white'
              : 'border-slate-300 text-transparent hover:border-indigo-500'
          }`}
        >
          <Check className="w-3 h-3" />
        </button>
        
        {/* Text & Tag & Indicators */}
        <div 
           className="flex flex-col min-w-0 flex-1 cursor-pointer"
           onClick={() => onEdit(todo)}
        >
           <div className="flex items-start justify-between gap-2">
             <span className={`text-base leading-snug transition-all select-none break-words ${todo.isCompleted ? 'text-slate-400 line-through decoration-slate-400' : 'text-slate-700'}`}>
               {todo.text}
             </span>
           </div>
           
           {/* Metadata Row */}
           <div className="flex items-center gap-3 mt-1.5 flex-wrap">
              {tag && !todo.isCompleted && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wide flex-shrink-0 ${tagStyle}`}>
                  {tag.name}
                </span>
              )}
              
              {durationString && !todo.isCompleted && (
                 <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md" title="Планируемое время">
                   <Timer className="w-3 h-3" />
                   <span>{durationString}</span>
                 </div>
              )}
              
              {hasDescription && (
                <div className="flex items-center gap-1 text-slate-400" title="Есть описание">
                   <AlignLeft className="w-3.5 h-3.5" />
                </div>
              )}

              {hasSubtasks && (
                <div className={`flex items-center gap-1 text-[11px] font-medium ${completedSubtasks === totalSubtasks ? 'text-green-600' : 'text-slate-400'}`} title="Подзадачи">
                   <ListChecks className="w-3.5 h-3.5" />
                   <span>{completedSubtasks}/{totalSubtasks}</span>
                </div>
              )}
           </div>
        </div>
      </div>

      <button
        onClick={(e) => { e.stopPropagation(); onDelete(todo.id); }}
        className="ml-2 p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all focus:opacity-100 self-start mt-0.5"
        aria-label="Удалить задачу"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
};
