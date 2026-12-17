import { createContext, useContext } from 'react';
import type { LayoutMode } from '../lib/layout';

export interface LayoutInfo { mode: LayoutMode; width: number }
export const LayoutContext = createContext<LayoutInfo>({ mode: 'canvas', width: 1920 });
export const useLayout = () => useContext(LayoutContext);
