import { Home, Clock, BarChart2, User } from 'lucide-react';

type Tab = 'home' | 'history' | 'report' | 'profile';

interface BottomNavigationProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const tabs = [
  { id: 'home' as Tab, label: 'Home', icon: Home },
  { id: 'history' as Tab, label: 'History', icon: Clock },
  { id: 'report' as Tab, label: 'Report', icon: BarChart2 },
  { id: 'profile' as Tab, label: 'Profile', icon: User },
];

export default function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border/50 safe-area-pb">
      <div className="flex items-center justify-around px-2 py-2 max-w-lg mx-auto">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-2xl transition-all duration-200 min-w-[64px] ${
                isActive
                  ? 'text-mint'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              aria-label={label}
            >
              <div className={`relative flex items-center justify-center w-10 h-10 rounded-2xl transition-all duration-200 ${
                isActive ? 'bg-mint-light dark:bg-mint/20' : ''
              }`}>
                <Icon className={`w-5 h-5 transition-all duration-200 ${isActive ? 'scale-110' : ''}`} />
                {isActive && (
                  <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-mint" />
                )}
              </div>
              <span className={`text-xs font-semibold transition-all duration-200 ${isActive ? 'text-mint' : ''}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
