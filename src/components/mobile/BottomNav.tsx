import React from 'react';
import {
  Landmark,
  LayoutDashboard,
  Lightbulb,
  MapPin,
  MessageSquareText,
  User,
} from 'lucide-react';
import { LanguageCode, MobileTab } from '../../types/krishi';
import { MOBILE_TRANSLATIONS } from '../../data/translations';

interface BottomNavProps {
  activeTab: MobileTab;
  language: LanguageCode;
  onSelectTab: (tab: MobileTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  language,
  onSelectTab,
}) => {
  const t = MOBILE_TRANSLATIONS[language];

  const items: {
    id: MobileTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'dashboard', label: t.bottomNav.dashboard, icon: LayoutDashboard },
    { id: 'farms', label: t.bottomNav.myFarms, icon: MapPin },
    { id: 'advice', label: t.bottomNav.advice, icon: Lightbulb },
    { id: 'schemes', label: t.bottomNav.schemes, icon: Landmark },
    { id: 'assistant', label: t.bottomNav.aiAssistant, icon: MessageSquareText },
    { id: 'profile', label: t.bottomNav.profile, icon: User },
  ];

  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#DDE3D5] shadow-[0_-2px_10px_rgba(20,41,27,0.05)]"
    >
      <div className="max-w-5xl mx-auto grid grid-cols-6 h-16">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center justify-center gap-1 px-1 min-h-[44px] transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#19733D] font-semibold'
                  : 'text-[#55695C] hover:text-[#14291B]'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
              <span className="text-[10px] sm:text-[11px] leading-none whitespace-nowrap truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
