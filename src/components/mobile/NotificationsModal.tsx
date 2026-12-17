import React from 'react';
import { Bell, CheckCheck, Trash2, X } from 'lucide-react';
import {
  DashboardModule,
  LanguageCode,
  NotificationServiceKey,
  UserNotification,
} from '../../types/krishi';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';

interface NotificationsModalProps {
  open: boolean;
  language: LanguageCode;
  notifications: UserNotification[];
  onClose: () => void;
  onMarkRead: (notificationId: string) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
  onDeleteNotification?: (notificationId: string) => Promise<void>;
  onNavigateModule: (mod: DashboardModule) => void;
}

const SERVICE_BY_TARGET: Partial<Record<DashboardModule, NotificationServiceKey>> = {
  farms: 'farms',
  advice: 'advice',
  weather: 'weather',
  soil: 'soil',
  seed: 'seed',
  schedule: 'schedule',
  market: 'market',
  schemes: 'schemes',
  students: 'students',
  labs: 'labs',
  assistant: 'assistant',
};

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  open,
  language,
  notifications,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onDeleteNotification,
  onNavigateModule,
}) => {
  if (!open) return null;

  const nCopy = MODULE_TRANSLATIONS[language].notifications;
  const unreadCount = notifications.filter((n) => !n.read).length;
  const locale = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#14291B]/30 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#FFFDF0] border border-[#DDE3D5] rounded-t-3xl sm:rounded-2xl w-full max-w-lg max-h-[82vh] flex flex-col shadow-xl overflow-hidden">
        <div className="px-5 py-4 bg-[#E7EDE0] border-b border-[#CFD9C4] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#19733D] text-white flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-serif-heading font-bold text-lg text-[#14291B]">
                {nCopy.title}
              </h2>
              {unreadCount > 0 && (
                <p className="text-xs font-semibold text-[#19733D] tabular-nums">
                  {unreadCount} {nCopy.unreadLabel}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => void onMarkAllRead()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#19733D] bg-white border border-[#CFD9C4] rounded-lg hover:bg-[#FFFDF0] cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>{nCopy.markAllRead}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 flex items-center justify-center rounded-xl text-[#4A6151] hover:bg-[#D8E2CE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 overflow-y-auto space-y-2.5">
          {notifications.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <Bell className="w-7 h-7 text-[#19733D]/60 mx-auto" />
              <p className="text-sm text-[#4A6151]">{nCopy.emptyTitle}</p>
            </div>
          ) : (
            notifications.map((n) => {
              const serviceKey = SERVICE_BY_TARGET[n.moduleTarget];
              const serviceLabel = serviceKey ? nCopy.serviceNames[serviceKey] : '';
              return (
                <div
                  key={n.id}
                  className={`flex items-start justify-between gap-2 p-3.5 rounded-xl border transition-colors ${
                    n.read
                      ? 'bg-white border-[#DDE3D5] hover:border-[#19733D]/50'
                      : 'bg-[#E7EDE0]/70 border-[#19733D]/40 hover:border-[#19733D]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (!n.read) void onMarkRead(n.id);
                      onNavigateModule(n.moduleTarget);
                      onClose();
                    }}
                    className="flex-1 text-left cursor-pointer space-y-1 min-w-0"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      {serviceLabel && (
                        <span className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-[#E7EDE0] text-[#19733D] border border-[#CFD9C4]">
                          {serviceLabel}
                        </span>
                      )}
                      {n.important && (
                        <span className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                          {nCopy.importantBadge}
                        </span>
                      )}
                      {!n.read && <span className="w-2 h-2 rounded-full bg-[#19733D] shrink-0" />}
                    </div>
                    <p className="text-sm font-semibold text-[#14291B]">{n.title}</p>
                    <p className="text-xs text-[#385040] leading-relaxed">{n.body}</p>
                    <p className="text-[11px] text-[#4A6151] tabular-nums">
                      {n.senderName}
                      {n.createdAtIso
                        ? ` · ${new Date(n.createdAtIso).toLocaleString(locale, {
                            timeZone: 'Asia/Kolkata',
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })} ${nCopy.istSuffix}`
                        : ''}
                    </p>
                  </button>

                  {onDeleteNotification && (
                    <button
                      type="button"
                      aria-label={nCopy.deleteAria}
                      title={nCopy.deleteAria}
                      onClick={(e) => {
                        e.stopPropagation();
                        void onDeleteNotification(n.id);
                      }}
                      className="p-1.5 rounded-lg text-[#4A6151] hover:text-[#DC2626] hover:bg-[#FEF2F2] shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
