import React from 'react';
import { ClipboardList } from 'lucide-react';

export const EmptyState: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center animate-in fade-in zoom-in duration-500">
      <div className="bg-slate-100 p-4 rounded-full mb-4">
        <ClipboardList className="w-12 h-12 text-slate-400" />
      </div>
      <h3 className="text-xl font-semibold text-slate-700 mb-1">Список пуст</h3>
      <p className="text-slate-500 max-w-xs">
        Пока задач нет. Добавьте новую задачу выше, чтобы начать планирование.
      </p>
    </div>
  );
};