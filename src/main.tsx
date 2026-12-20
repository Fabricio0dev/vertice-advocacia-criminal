import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import App from './App';
import { nivelMovimento } from './hooks/useReducedMotion';

document.documentElement.classList.add(`movimento-${nivelMovimento(window.matchMedia('(prefers-reduced-motion: reduce)').matches)}`);

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
