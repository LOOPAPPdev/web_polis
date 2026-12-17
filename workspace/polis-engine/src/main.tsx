import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/figtree/400.css';
import '@fontsource/figtree/500.css';
import '@fontsource/figtree/600.css';
import '@fontsource/figtree/700.css';
import './tokens/ui.css';
import './tokens/engine.css';
import './tokens/semantic.css';
import './tokens/base.css';
import { AppShell } from './app/AppShell';
import { ViewportStage } from './app/ViewportStage';
import { ViewDeck } from './views/ViewDeck/ViewDeck';

// ?embed=deck: slide 06 do deck, estado fixo e texto ≥ 24 px (DS-06 do deck)
const deck = new URLSearchParams(location.search).get('embed') === 'deck';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {deck ? <ViewportStage><ViewDeck /></ViewportStage> : <AppShell />}
  </StrictMode>,
);
