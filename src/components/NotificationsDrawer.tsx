import { Bell, CheckCheck, X } from 'lucide-react';
import { useEffect } from 'react';
import type { AppNotification } from '../types/editorial';

interface NotificationsDrawerProps {
  isOpen: boolean;
  notifications: AppNotification[];
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}

export function NotificationsDrawer({
  isOpen,
  notifications,
  onClose,
  onMarkRead,
  onMarkAllRead,
}: NotificationsDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#171717]/60 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="notifications-title"
        className="flex h-full w-full max-w-md flex-col border-l border-[#E8E5DF] bg-[#FFFEFA] text-[#171717] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#E8E5DF] px-5 py-4">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#171717]" aria-hidden="true" />
            <h2 id="notifications-title" className="font-serif text-xl font-normal text-[#171717]">
              Notifications
            </h2>
            {unreadCount > 0 && (
              <span className="font-mono text-xs text-[#525252]">({unreadCount} unread)</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex min-h-[36px] items-center gap-1 border border-[#D8D3C8] px-2.5 py-1 text-[11px] font-medium text-[#171717] hover:border-[#171717]"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark all read</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E5DF] text-[#171717] hover:border-[#171717]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#E8E5DF] px-5">
          {notifications.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#666666]">
              No notifications yet. Editorial updates, replies, and department notices appear here.
            </p>
          ) : (
            notifications.map((note) => (
              <div
                key={note.id}
                className={`py-4 ${note.read ? 'opacity-75' : 'bg-[#FBF9F5]/60 -mx-5 px-5'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#666666]">
                    {note.type.replace('_', ' ')} ·{' '}
                    {new Date(note.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                  {!note.read && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(note.id)}
                      className="text-[11px] font-medium underline underline-offset-4 text-[#171717]"
                    >
                      Mark read
                    </button>
                  )}
                </div>
                <h3 className="mt-1 font-serif text-base font-normal text-[#171717]">
                  {note.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#525252]">{note.message}</p>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
