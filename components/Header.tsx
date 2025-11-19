import React from 'react';
import { LayoutList } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  return (
    <header className="mb-6 pl-2">
      <div className="flex items-center gap-3 mb-1">
        <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200">
          <LayoutList className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">{title}</h1>
      </div>
      <p className="text-slate-500 font-medium ml-14">{subtitle}</p>
    </header>
  );
};