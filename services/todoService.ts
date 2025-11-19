
import { Todo, DayId, TimeOfDay, Tag } from '../types';

const STORAGE_KEY_TODOS = 'todo-app-v1-data';
const STORAGE_KEY_TAGS = 'todo-app-v1-tags';

// Хелпер для получения ID текущего дня недели
export const getCurrentDayId = (): DayId => {
  const dayIndex = new Date().getDay(); // 0 = Sun, 1 = Mon...
  const map: DayId[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[dayIndex];
};

// Форматирование минут в строку "1ч 30м"
export const formatDuration = (minutes: number | undefined): string => {
  if (!minutes || minutes <= 0) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  
  if (h > 0 && m > 0) return `${h}ч ${m}м`;
  if (h > 0) return `${h}ч`;
  return `${m}м`;
};

// Дефолтные теги
const DEFAULT_TAGS: Tag[] = [
  { id: 'work', name: 'Работа', color: 'blue' },
  { id: 'personal', name: 'Личное', color: 'emerald' },
  { id: 'urgent', name: 'Важно', color: 'red' },
];

export const TodoService = {
  // --- TODOS ---
  getTodos: (): Todo[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY_TODOS);
      if (!data) return [];

      const parsedData: Partial<Todo>[] = JSON.parse(data);

      const currentDay = getCurrentDayId();
      
      const safeData = parsedData.map(todo => ({
        ...todo,
        dayId: todo.dayId || currentDay,
        description: todo.description || '',
        subtasks: todo.subtasks || [],
        duration: todo.duration || 0
      })) as Todo[];

      return safeData;
    } catch (error) {
      console.error('Ошибка при чтении задач:', error);
      return [];
    }
  },

  saveTodos: (todos: Todo[]): void => {
    try {
      localStorage.setItem(STORAGE_KEY_TODOS, JSON.stringify(todos));
    } catch (error) {
      console.error('Ошибка при сохранении задач:', error);
    }
  },

  createTodo: (text: string, dayId: DayId, timeOfDay?: TimeOfDay, tagId?: string, duration?: number): Todo => {
    return {
      id: crypto.randomUUID(),
      text,
      isCompleted: false,
      createdAt: Date.now(),
      dayId,
      timeOfDay,
      tagId,
      duration: duration || 0,
      description: '',
      subtasks: []
    };
  },

  // --- TAGS ---
  getTags: (): Tag[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY_TAGS);
      if (!data) {
        // Если тегов нет, сохраняем дефолтные и возвращаем их
        localStorage.setItem(STORAGE_KEY_TAGS, JSON.stringify(DEFAULT_TAGS));
        return DEFAULT_TAGS;
      }
      return JSON.parse(data);
    } catch (error) {
      console.error('Ошибка при чтении тегов:', error);
      return DEFAULT_TAGS;
    }
  },

  saveTags: (tags: Tag[]): void => {
    try {
      localStorage.setItem(STORAGE_KEY_TAGS, JSON.stringify(tags));
    } catch (error) {
      console.error('Ошибка при сохранении тегов:', error);
    }
  },
  
  createTag: (name: string, color: string): Tag => {
    return {
      id: crypto.randomUUID(),
      name,
      color
    }
  }
};
