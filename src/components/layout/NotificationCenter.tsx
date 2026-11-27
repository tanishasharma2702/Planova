import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCircle,
  AlertTriangle,
  Clock,
  Trash2,
  Calendar,
  Users,
  CheckCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getNotificationsByUser,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  getEventsByUser,
  getTasksByEvent,
  getExpensesByEvent,
  addNotification,
} from '../../services/dataService';
import { AppNotification } from '../../types';
import { isPast, parseISO, isToday, differenceInDays } from 'date-fns';

export const NotificationCenter: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadNotifications = async () => {
    if (!user) return;
    try {
      const list = await getNotificationsByUser(user.uid);
      setNotifications(list);

      // Proactively check for upcoming deadlines or budget warnings if no notifications exist yet
      if (list.length === 0) {
        const events = await getEventsByUser(user.uid);
        for (const evt of events) {
          // Check event approaching
          if (evt.date) {
            try {
              const d = parseISO(evt.date);
              const diff = differenceInDays(d, new Date());
              if (diff >= 0 && diff <= 3) {
                await addNotification({
                  userId: user.uid,
                  eventId: evt.id,
                  eventName: evt.name,
                  type: 'event_approaching',
                  title: `Event Approaching: ${evt.name}`,
                  titleHi: `इवेंट निकट आ रहा है: ${evt.name}`,
                  message: `Your celebration "${evt.name}" is scheduled for ${evt.date} (${diff === 0 ? 'Today!' : `in ${diff} day(s)`}).`,
                  messageHi: `आपका उत्सव "${evt.name}" ${evt.date} को निर्धारित है (${diff === 0 ? 'आज ही!' : `${diff} दिन में`})।`,
                  link: `/events/${evt.id}`,
                });
              }
            } catch {}
          }

          // Check tasks overdue
          const tasks = await getTasksByEvent(evt.id, user.uid);
          const overdue = tasks.filter((t) => !t.isCompleted && t.deadline && isPast(parseISO(t.deadline)) && !isToday(parseISO(t.deadline)));
          if (overdue.length > 0) {
            await addNotification({
              userId: user.uid,
              eventId: evt.id,
              eventName: evt.name,
              type: 'task_overdue',
              title: `Overdue Tasks in ${evt.name}`,
              titleHi: `${evt.name} में अतिदेय कार्य`,
              message: `You have ${overdue.length} task(s) past their deadline. Please complete or reschedule them.`,
              messageHi: `आपके ${overdue.length} कार्य समय-सीमा पार कर चुके हैं। कृपया उन्हें पूरा करें।`,
              link: `/events/${evt.id}?tab=tasks`,
            });
          }

          // Check budget warning
          const expenses = await getExpensesByEvent(evt.id, user.uid);
          const totalSpent = expenses.reduce((s, x) => s + (x.actualCost || x.estimatedCost || 0), 0);
          if (evt.totalBudget && totalSpent > evt.totalBudget) {
            await addNotification({
              userId: user.uid,
              eventId: evt.id,
              eventName: evt.name,
              type: 'budget_exceeded',
              title: `Budget Exceeded: ${evt.name}`,
              titleHi: `बजट सीमा पार: ${evt.name}`,
              message: `Total expenses (₹${totalSpent.toLocaleString('en-IN')}) have exceeded your budget (₹${evt.totalBudget.toLocaleString('en-IN')}).`,
              messageHi: `कुल खर्च (₹${totalSpent.toLocaleString('en-IN')}) आपके निर्धारित बजट से अधिक हो गया है।`,
              link: `/events/${evt.id}?tab=budget`,
            });
          }
        }

        // Re-read after proactive checks
        const updated = await getNotificationsByUser(user.uid);
        setNotifications(updated);
      }
    } catch (err) {
      console.warn('Error loading notifications', err);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const handleMarkAllRead = async () => {
    if (!user) return;
    await markAllNotificationsRead(user.uid);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteNotification(id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleNotificationClick = async (notif: AppNotification) => {
    if (!notif.isRead) {
      await markNotificationRead(notif.id);
      setNotifications((prev) => prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n)));
    }
    setIsOpen(false);
    if (notif.link) {
      navigate(notif.link);
    }
  };

  const getIconForType = (type: AppNotification['type']) => {
    switch (type) {
      case 'rsvp_received':
        return <Users className="w-4 h-4 text-planova-rose" />;
      case 'budget_exceeded':
      case 'budget_warning':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'task_overdue':
      case 'task_deadline':
        return <Clock className="w-4 h-4 text-amber-500" />;
      case 'event_approaching':
      default:
        return <Calendar className="w-4 h-4 text-planova-olive" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) loadNotifications();
        }}
        className="relative p-2 rounded-xl text-planova-brown dark:text-planova-cream-200 hover:bg-planova-cream-200 dark:hover:bg-planova-dark-card transition-colors focus:outline-none"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-planova-rose text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-planova-dark-bg animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border shadow-warm-lg z-50 overflow-hidden animate-in fade-in-50 zoom-in-95">
          {/* Header */}
          <div className="p-3.5 border-b border-planova-cream-300 dark:border-planova-dark-border flex items-center justify-between bg-planova-cream-100/60 dark:bg-planova-dark-bg">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-sm text-planova-brown dark:text-planova-cream-100">
                {isHi ? 'सूचनाएं' : 'Notifications'}
              </span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-planova-rose text-white">
                  {unreadCount} {isHi ? 'नई' : 'new'}
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-[11px] font-semibold text-planova-rose hover:underline flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>{isHi ? 'सभी पढ़ें' : 'Mark all read'}</span>
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-planova-cream-200 dark:divide-planova-dark-border">
            {notifications.length === 0 ? (
              <div className="py-10 text-center px-4 text-planova-brown/60 dark:text-planova-dark-muted">
                <Bell className="w-8 h-8 text-planova-rose/40 mx-auto mb-2" />
                <p className="font-semibold text-xs text-planova-brown dark:text-planova-cream-100">
                  {isHi ? 'कोई नई सूचना नहीं है' : 'All caught up!'}
                </p>
                <p className="text-[11px] mt-0.5">
                  {isHi ? 'आरएसवीपी, कार्य समय-सीमा व बजट अलर्ट यहाँ दिखेंगे।' : 'New RSVPs, task deadlines and budget alerts appear here.'}
                </p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`p-3.5 transition-colors cursor-pointer flex items-start gap-3 ${
                    notif.isRead
                      ? 'bg-white dark:bg-planova-dark-card hover:bg-planova-cream-100/40 dark:hover:bg-planova-dark-bg/60 opacity-80'
                      : 'bg-planova-cream-100/50 dark:bg-planova-dark-bg hover:bg-planova-cream-100/80 font-medium'
                  }`}
                >
                  <div className="mt-0.5 w-7 h-7 rounded-xl bg-planova-cream-200 dark:bg-planova-dark-card flex items-center justify-center shrink-0">
                    {getIconForType(notif.type)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="font-bold text-xs text-planova-brown dark:text-planova-cream-100 truncate">
                        {isHi && notif.titleHi ? notif.titleHi : notif.title}
                      </span>
                      <span className="text-[10px] text-planova-brown/50 dark:text-planova-dark-muted shrink-0">
                        {new Date(notif.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <p className="text-xs text-planova-brown/80 dark:text-planova-dark-muted leading-relaxed line-clamp-2">
                      {isHi && notif.messageHi ? notif.messageHi : notif.message}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 self-center">
                    {!notif.isRead && (
                      <button
                        onClick={(e) => handleMarkAsRead(notif.id, e)}
                        title={isHi ? 'पढ़ा हुआ चिह्नित करें' : 'Mark as read'}
                        className="p-1 rounded hover:bg-planova-cream-200 text-planova-rose transition-colors"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={(e) => handleDelete(notif.id, e)}
                      title={isHi ? 'हटाएं' : 'Delete'}
                      className="p-1 rounded hover:bg-red-50 text-planova-brown/40 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
