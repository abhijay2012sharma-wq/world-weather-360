import { Globe, CloudSun, Compass, AlertTriangle, Heart } from 'lucide-react';
import type { NavTab } from '../types/weather';

interface BottomNavProps {
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  alertCount: number;
}

const ITEMS: Array<{ id: NavTab; label: string; icon: typeof Globe }> = [
  { id: 'world', label: 'World', icon: Globe },
  { id: 'forecast', label: 'Forecast', icon: CloudSun },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
  { id: 'favourites', label: 'Favourites', icon: Heart },
];

export function BottomNav({ activeTab, onChangeTab, alertCount }: BottomNavProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-[1000] px-3 pb-safe pointer-events-none"
      aria-label="Primary navigation"
    >
      <div className="max-w-lg mx-auto mb-2 glass-panel rounded-2xl px-1.5 py-1.5 flex items-center justify-between pointer-events-auto">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-tab-${item.id}`}
              onClick={() => onChangeTab(item.id)}
              className={`relative flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-all cursor-pointer ${
                isActive
                  ? 'bg-sky-500/18 text-sky-400'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
              <span className="text-[10px] font-semibold tracking-tight">{item.label}</span>
              {item.id === 'alerts' && alertCount > 0 && (
                <span className="absolute top-1 right-[24%] min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {alertCount > 9 ? '9+' : alertCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
