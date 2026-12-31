import '@fontsource-variable/anek-latin/standard.css';
import '@fontsource/noto-nastaliq-urdu/arabic-700.css';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import './styles/site.css';
import './styles/app.css';
import './styles/hero.css';
import './styles/food.css';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// Build mein HTML pehle se bana hota hai (tez aur Google ke liye), dev mein nahi.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
