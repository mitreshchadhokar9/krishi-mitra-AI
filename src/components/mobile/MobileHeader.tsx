import React from 'react';
import { Bell, LogOut, Menu, Moon, Phone, Sprout, Sun, User } from 'lucide-react';
import { LanguageCode } from '../../types/krishi';
import { MOBILE_TRANSLATIONS } from '../../data/translations';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';

interface MobileHeaderProps {
  language: LanguageCode;
  isDarkMode?: boolean;
  unreadNotificationsCount?: number;
  onChangeLanguage: (lang: LanguageCode) => void;
  onOpenMenu: () => void;
  onToggleDarkMode?: () => void;
  onToggleContrastInfo?: () => void;
  onOpenNotifications?: () => void;
  onOpenHelpline: () => void;
  onOpenProfile: () => void;
  onLogout: () => void;
  onGoHome: () => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({
  language,
  isDarkMode = false,
  unreadNotificationsCount = 0,
  onChangeLanguage,
  onOpenMenu,
  onToggleDarkMode,
  onToggleContrastInfo,
  onOpenNotifications,
  onOpenHelpline,
  onOpenProfile,
  onLogout,
  onGoHome,
}) => {
  const t = MOBILE_TRANSLATIONS[language];
  const h = MODULE_TRANSLATIONS[language].header;

  const handleThemeToggle = () => {
    if (onToggleDarkMode) {
      onToggleDarkMode();
    } else if (onToggleContrastInfo) {
      onToggleContrastInfo();
    }
  };

  return (
    <header className="bg-[#E7EDE0] border-b border-[#CFD9C4] px-3 sm:px-6 py-2.5">
      <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Left: Hamburger + Green Logo + Brand Text */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={h.openMenu}
            title={h.openMenu}
            className="w-10 h-10 flex items-center justify-center rounded-xl text-[#14291B] hover:bg-[#D8E2CE] transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <span className="w-9 h-9 rounded-xl bg-[#19733D] flex items-center justify-center shrink-0 shadow-xs">
              <Sprout className="w-5 h-5 text-white" />
            </span>
            <span className="font-serif-heading font-bold text-base sm:text-lg text-[#14291B] whitespace-nowrap truncate">
              {t.brandName}
            </span>
          </button>
        </div>

        {/* Right: Language selector, Notifications, Display mode, Helpline, Profile, Logout */}
        <div className="flex items-center gap-1 sm:gap-1.5 ml-auto">
          {/* Language Selector */}
          <div
            className="inline-flex items-center bg-[#FFFDF0] border border-[#CFD9C4] rounded-lg p-0.5 text-[11px] font-medium"
            role="group"
            aria-label="Language"
          >
            {(
              [
                { code: 'en', label: 'EN' },
                { code: 'hi', label: 'हिंदी' },
                { code: 'mr', label: 'मराठी' },
              ] as const
            ).map((lang, idx) => (
              <React.Fragment key={lang.code}>
                {idx > 0 && <span className="text-[#9AA892] px-0.5 select-none">|</span>}
                <button
                  type="button"
                  onClick={() => onChangeLanguage(lang.code)}
                  className={`px-1.5 py-1 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    language === lang.code
                      ? 'bg-[#19733D] text-white font-semibold'
                      : 'text-[#14291B] hover:bg-[#E7EDE0]'
                  }`}
                >
                  {lang.label}
                </button>
              </React.Fragment>
            ))}
          </div>

          {onOpenNotifications && (
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={h.notifications}
              title={h.notifications}
              className="relative w-9 h-9 flex items-center justify-center rounded-xl text-[#14291B] hover:bg-[#D8E2CE] transition-colors cursor-pointer shrink-0"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#19733D] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleThemeToggle}
            aria-label={isDarkMode ? h.switchToLight : h.switchToDark}
            title={isDarkMode ? h.switchToLight : h.switchToDark}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-[#14291B] hover:bg-[#D8E2CE] transition-colors cursor-pointer shrink-0"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenHelpline}
            aria-label={h.helpline}
            title={h.helpline}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-[#14291B] hover:bg-[#D8E2CE] transition-colors cursor-pointer shrink-0"
          >
            <Phone className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label={h.profile}
            title={h.profile}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-[#14291B] hover:bg-[#D8E2CE] transition-colors cursor-pointer shrink-0"
          >
            <User className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            aria-label={h.signOut}
            title={h.signOut}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-[#14291B] hover:bg-[#D8E2CE] transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
