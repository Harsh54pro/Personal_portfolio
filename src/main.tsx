import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/500.css';
import '@fontsource/pixelify-sans/600.css';
import './styles/global.css';
import { App } from './app/App';
import { content } from './data/content';
import { countPlaceholders, validateContent } from './data/validate';

if (import.meta.env.DEV) {
  const problems = validateContent(content);
  if (problems.length) console.warn('[content] validation problems:\n' + problems.join('\n'));
  const n = countPlaceholders(content);
  if (n) console.info(`[content] ${n} placeholder record(s) remain in src/data/content.ts`);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
