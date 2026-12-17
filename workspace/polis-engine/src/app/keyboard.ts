import { useEffect } from 'react';
import { useStore } from '../state/store';
import type { StageId } from '../data/types';

/** Controles (§7.3). Os momentos não avançam sozinhos. */
export function useKeyboard() {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.closest('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey)) return;
      const s = useStore.getState();
      const k = e.key;
      if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !(t instanceof HTMLButtonElement))) { s.next(); e.preventDefault(); }
      else if (k === 'ArrowLeft' || k === 'PageUp') { s.prev(); e.preventDefault(); }
      else if (/^[1-6]$/.test(k)) s.goStage(Number(k) as StageId);
      else if (k === '0' || k === 'Escape') s.overview();
      else if (k === 'v' || k === 'V') s.cycleView();
      else if ((k === 'r' || k === 'R') && confirm('Reiniciar a demonstração?')) s.reset();
    };
    addEventListener('keydown', on); return () => removeEventListener('keydown', on);
  }, []);
}
