import React, { useState, useEffect } from 'react';
import type { AppNotification } from '../shared/types';
import { Language, NotificationType } from '../shared/enums';
import { api } from '../services/MockApi';
import { Bell, CheckCheck, Megaphone, AlertTriangle, FileText, CheckCircle2 } from 'lucide-react';

interface NotificationsScreenProps {
  captainId: string;
  lang: Language;
}

export const NotificationsScreen: React.FC<NotificationsScreenProps> = ({ captainId, lang }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    const unsub = api.subscribeNotifications(captainId, (list) => {
      setNotifications(list);
    });
    return unsub;
  }, [captainId]);

  const handleMarkAllRead = async () => {
    for (const notif of notifications) {
      if (!notif.read) {
        await api.markNotificationRead(notif.id);
      }
    }
  };

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case NotificationType.ANNOUNCEMENT:
        return <Megaphone className="w-5 h-5 text-[#5B7CF5]" />;
      case NotificationType.PAYMENT:
        return <AlertTriangle className="w-5 h-5 text-[#E0A33A]" />;
      case NotificationType.DOCUMENT:
        return <FileText className="w-5 h-5 text-emerald-400" />;
      default:
        return <Bell className="w-5 h-5 text-blue-400" />;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0B1020] text-white p-4 space-y-4 max-w-lg mx-auto w-full pb-10">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm text-white">सूचना केन्द्र (Notifications)</h3>
        {notifications.some((n) => !n.read) && (
          <button
            onClick={handleMarkAllRead}
            className="text-xs text-[#5B7CF5] font-semibold flex items-center gap-1 hover:underline"
          >
            <CheckCheck className="w-4 h-4" />
            <span>सबै पढिसकिएको बनाउनुहोस्</span>
          </button>
        )}
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="text-center py-12 text-[#98A2BF] text-xs">
            कुनै नयाँ सूचना छैन।
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => api.markNotificationRead(notif.id)}
              className={`p-4 rounded-3xl border transition-all cursor-pointer ${
                notif.read
                  ? 'bg-[#161B2E] border-[#2A3152] opacity-80'
                  : 'bg-[#1B2444] border-[#5B7CF5] shadow-lg ring-1 ring-blue-500/20'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-2xl bg-[#10162B] border border-[#2A3152] shrink-0">
                  {getIcon(notif.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-xs text-white">
                      {lang === Language.NE ? notif.titleNe : notif.titleEn}
                    </h4>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-[#5B7CF5]" />
                    )}
                  </div>
                  <p className="text-xs text-[#98A2BF] mt-1 leading-relaxed">
                    {lang === Language.NE ? notif.bodyNe : notif.bodyEn}
                  </p>
                  <span className="text-[10px] text-[#98A2BF]/70 mt-2 block">
                    {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
