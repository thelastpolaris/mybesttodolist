
import React from 'react';
import { Tag, TAG_COLORS } from '../types';
import { Tag as TagIcon } from 'lucide-react';

interface TagFilterProps {
  tags: Tag[];
  activeTagId: string | null;
  onSelectTag: (tagId: string | null) => void;
}

export const TagFilter: React.FC<TagFilterProps> = ({ tags, activeTagId, onSelectTag }) => {
  
  const getTagStyle = (colorName: string) => {
    const colorDef = TAG_COLORS.find(c => c.name === colorName) || TAG_COLORS[0];
    return colorDef.hex;
  };

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
      <span className="text-xs font-medium text-slate-400 uppercase tracking-wider mr-1 flex-shrink-0">
        Фильтр:
      </span>
      
      <button
        onClick={() => onSelectTag(null)}
        className={`
          flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all border
          ${activeTagId === null 
            ? 'bg-slate-800 text-white border-slate-800' 
            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
          }
        `}
      >
        Все задачи
      </button>

      {tags.map(tag => {
        const isActive = activeTagId === tag.id;
        const styleClass = getTagStyle(tag.color);
        
        return (
          <div key={tag.id} className="relative group flex-shrink-0">
            <button
              onClick={() => onSelectTag(isActive ? null : tag.id)}
              className={`
                flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all border
                ${isActive 
                  ? `ring-2 ring-offset-1 ring-indigo-500 ${styleClass} border-transparent`
                  : `bg-white text-slate-600 border-slate-200 hover:border-slate-300`
                }
              `}
            >
              <TagIcon className="w-3 h-3" />
              {tag.name}
            </button>
          </div>
        );
      })}
    </div>
  );
};
