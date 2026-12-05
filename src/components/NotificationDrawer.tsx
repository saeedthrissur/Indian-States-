import React from 'react';
import {
  ArrowLeft,
  Bell,
  CheckCheck,
  Gift,
  MessageSquare,
  Shield,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { t } from '../data/i18n';
import { NotificationItem, PlayerProfile } from '../types/game';

interface NotificationDrawerProps {
  open: boolean;
  profile: PlayerProfile;
  onClose: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onSelectNotification: (item: NotificationItem) => void;
}

function formatRelativeTime(ts: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  open,
  profile,
  onClose,
  onMarkAllRead,
  onClearAll,
  onSelectNotification,
}) => {
  if (!open) return null;

  const lang = profile.language;
  const items = [...(profile.notifications ?? [])].sort((a, b) => b.timestamp - a.timestamp);
  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-md h-full shadow-2xl border-l border-slate-200 flex flex-col overflow-hidden">
        {/* Top Bar with Back Button */}
        <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0 bg-slate-50/80">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t(lang, 'back')}</span>
            </button>
            <div className="flex items-center gap-1.5 min-w-0">
              <Bell className="w-4 h-4 text-orange-600 shrink-0" />
              <h2 className="text-base font-extrabold font-display text-slate-900 truncate">
                {t(lang, 'notifications')}
              </h2>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-extrabold tabular-nums">
                  {unreadCount}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'close')}
            className="w-8 h-8 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Strip */}
        {items.length > 0 && (
          <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={onMarkAllRead}
              disabled={unreadCount === 0}
              className="text-xs font-bold text-blue-700 hover:underline flex items-center gap-1 disabled:opacity-40 cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>{t(lang, 'markAllRead')}</span>
            </button>
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-bold text-slate-500 hover:text-red-600 flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t(lang, 'clearAll')}</span>
            </button>
          </div>
        )}

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {items.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-500 space-y-2">
              <Bell className="w-7 h-7 mx-auto text-slate-300" />
              <p>{t(lang, 'noNotifications')}</p>
            </div>
          ) : (
            items.map((n) => {
              const Icon =
                n.kind === 'GIFT'
                  ? Gift
                  : n.kind === 'CHAT'
                    ? MessageSquare
                    : n.kind === 'CLAN'
                      ? Shield
                      : Sparkles;
              const badgeColor =
                n.colorHex ??
                (n.kind === 'GIFT'
                  ? '#D97706'
                  : n.kind === 'CHAT'
                    ? '#2563EB'
                    : n.kind === 'CLAN'
                      ? '#059669'
                      : '#7C3AED');

              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onSelectNotification(n)}
                  className={`w-full text-left p-3.5 rounded-xl border transition flex items-start gap-3 cursor-pointer ${
                    !n.read
                      ? 'bg-blue-50/75 border-blue-300 ring-1 ring-blue-200'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: badgeColor }}
                  >
                    {n.symbolGlyph ? (
                      <span className="text-base leading-none">{n.symbolGlyph}</span>
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-slate-900 truncate">
                        {n.title}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400 shrink-0 tabular-nums">
                        {formatRelativeTime(n.timestamp)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-snug">{n.body}</p>
                  </div>
                  {!n.read && (
                    <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1.5" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
