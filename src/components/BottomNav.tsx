import React from 'react';
import { BookOpen, Camera, FolderCheck, Home } from 'lucide-react';
import { TRANSLATIONS, type Language } from '../data/translations';

export type AppRoute = 'home' | 'assess' | 'result' | 'action-plan' | 'guidance' | 'reports';

interface BottomNavProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  lang: Language;
  reportsCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentRoute,
  onNavigate,
  lang,
  reportsCount,
}) => {
  const t = TRANSLATIONS[lang];

  const items: Array<{
    route: AppRoute;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { route: 'home', label: t.navHome, Icon: Home },
    { route: 'assess', label: t.navAssess, Icon: Camera },
    { route: 'guidance', label: t.navGuidance, Icon: BookOpen },
    { route: 'reports', label: t.navReports, Icon: FolderCheck, badge: reportsCount },
  ];

  const isRouteActive = (route: AppRoute) => {
    if (route === 'assess' && (currentRoute === 'result' || currentRoute === 'action-plan')) {
      return true;
    }
    return currentRoute === route;
  };

  return (
    <nav
      aria-label={lang === 'hi' ? 'मुख्य नेविगेशन' : 'Main navigation'}
      className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#D9D2BC] shadow-[0_-4px_14px_rgba(28,43,33,0.08)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-4xl mx-auto grid grid-cols-4">
        {items.map(({ route, label, Icon, badge }) => {
          const active = isRouteActive(route);
          return (
            <button
              key={route}
              type="button"
              onClick={() => onNavigate(route)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center py-2.5 px-1 min-h-[60px] text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? 'text-[#1F5D3A] bg-[#E9F3E4]/65'
                  : 'text-[#526358] hover:bg-[#F7F4E8]'
              }`}
            >
              {active && (
                <span className="absolute top-0 inset-x-4 h-1 rounded-b-full bg-[#1F5D3A]" />
              )}
              <div className="relative">
                <Icon
                  className={`w-5 h-5 mb-0.5 ${active ? 'text-[#1F5D3A]' : 'text-[#526358]'}`}
                  aria-hidden="true"
                />
                {typeof badge === 'number' && badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E5B94B] text-[#1C2B21] text-[10px] font-extrabold flex items-center justify-center">
                    {badge > 99 ? '99+' : badge}
                  </span>
                )}
              </div>
              <span className="truncate max-w-full">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
