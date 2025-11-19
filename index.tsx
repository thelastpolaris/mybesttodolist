import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { LucideProps } from 'lucide-react';

// Глобальный импорт стилей не нужен, так как используем Tailwind CDN в index.html
// Но убедимся, что React и ReactDOM загружены корректно

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error("Не удалось найти корневой элемент 'root' для монтирования приложения.");
}

const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);