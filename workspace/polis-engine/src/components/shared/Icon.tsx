import { ScanSearch, Waypoints, Activity, Pentagon, LayoutDashboard, Presentation, type LucideProps } from 'lucide-react';
import type { IconName } from '../../data/types';

const MAP = { ScanSearch, Waypoints, Activity, Pentagon, LayoutDashboard, Presentation };
export function StageIcon({ name, ...p }: { name: IconName } & LucideProps) { const C = MAP[name]; return <C aria-hidden {...p} />; }
