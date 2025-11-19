
export type DayId = 'backlog' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening';

export interface Tag {
  id: string;
  name: string;
  color: string; // tailwind color name, e.g., 'red', 'blue'
}

export interface Subtask {
  id: string;
  text: string;
  isCompleted: boolean;
}

export interface Todo {
  id: string;
  text: string;
  isCompleted: boolean;
  createdAt: number;
  dayId: DayId;
  timeOfDay?: TimeOfDay;
  tagId?: string; // ID тега
  duration?: number; // Длительность в минутах
  description?: string;
  subtasks?: Subtask[];
}

export interface DayConfig {
  id: DayId;
  short: string;
  full: string;
}

export const BACKLOG_CONFIG: DayConfig = { id: 'backlog', short: 'Бэклог', full: 'Бэклог / Идеи' };

export const WEEK_DAYS: DayConfig[] = [
  { id: 'mon', short: 'Пн', full: 'Понедельник' },
  { id: 'tue', short: 'Вт', full: 'Вторник' },
  { id: 'wed', short: 'Ср', full: 'Среда' },
  { id: 'thu', short: 'Чт', full: 'Четверг' },
  { id: 'fri', short: 'Пт', full: 'Пятница' },
  { id: 'sat', short: 'Сб', full: 'Суббота' },
  { id: 'sun', short: 'Вс', full: 'Воскресенье' },
];

export type FilterType = 'all' | 'active' | 'completed';

export const TAG_COLORS = [
  { name: 'red', hex: 'bg-red-100 text-red-700 ring-red-600/20' },
  { name: 'orange', hex: 'bg-orange-100 text-orange-700 ring-orange-600/20' },
  { name: 'amber', hex: 'bg-amber-100 text-amber-700 ring-amber-600/20' },
  { name: 'green', hex: 'bg-green-100 text-green-700 ring-green-600/20' },
  { name: 'emerald', hex: 'bg-emerald-100 text-emerald-700 ring-emerald-600/20' },
  { name: 'teal', hex: 'bg-teal-100 text-teal-700 ring-teal-600/20' },
  { name: 'cyan', hex: 'bg-cyan-100 text-cyan-700 ring-cyan-600/20' },
  { name: 'blue', hex: 'bg-blue-100 text-blue-700 ring-blue-600/20' },
  { name: 'indigo', hex: 'bg-indigo-100 text-indigo-700 ring-indigo-600/20' },
  { name: 'violet', hex: 'bg-violet-100 text-violet-700 ring-violet-600/20' },
  { name: 'purple', hex: 'bg-purple-100 text-purple-700 ring-purple-600/20' },
  { name: 'fuchsia', hex: 'bg-fuchsia-100 text-fuchsia-700 ring-fuchsia-600/20' },
  { name: 'pink', hex: 'bg-pink-100 text-pink-700 ring-pink-600/20' },
  { name: 'rose', hex: 'bg-rose-100 text-rose-700 ring-rose-600/20' },
  { name: 'slate', hex: 'bg-slate-100 text-slate-700 ring-slate-600/20' },
];
