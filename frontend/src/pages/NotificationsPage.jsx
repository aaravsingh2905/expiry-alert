import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { AlertTriangle, Bell, CheckCheck, CheckCircle2, Clock, ExternalLink, XCircle } from 'lucide-react';
import { notificationService } from '../services/notificationService';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';

export default function NotificationsPage() {
  const { refreshTrigger, triggerGlobalRefresh } = useOutletContext();

  const [notifications, setNotifications] = useState([]);
  const [counts, setCounts] = useState({ unreadCount: 0, expiringCount: 0, expiredCount: 0 });
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await notificationService.getNotifications();
      setNotifications(data.notifications || []);
      setCounts({
        unreadCount: data.unreadCount || 0,
        expiringCount: data.expiringCount || 0,
        expiredCount: data.expiredCount || 0,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [refreshTrigger]);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      triggerGlobalRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      triggerGlobalRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredList = notifications.filter((n) => {
    if (filter === 'unread') return !n.IsRead;
    if (filter === 'expiring_soon') return n.NotificationType === 'expiring_soon';
    if (filter === 'expired') return n.NotificationType === 'expired';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Expiry Notifications</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Automated alerts for products expiring within 7 days and expired items
          </p>
        </div>
        {counts.unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
          >
            <CheckCheck className="h-4 w-4" />
            Mark All as Read
          </button>
        )}
      </div>

      {error && <AlertBanner type="error" message={error} />}

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Unread Alerts</p>
            <p className="text-2xl font-bold text-slate-900">{counts.unreadCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-amber-200/70 bg-amber-50/40 p-4 shadow-card">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Expiring Soon</p>
            <p className="text-2xl font-bold text-amber-900">{counts.expiringCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-rose-200/70 bg-rose-50/40 p-4 shadow-card">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
            <XCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">Expired Warnings</p>
            <p className="text-2xl font-bold text-rose-900">{counts.expiredCount}</p>
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: `All (${notifications.length})` },
          { key: 'unread', label: `Unread (${counts.unreadCount})` },
          { key: 'expiring_soon', label: `Expiring Soon (${counts.expiringCount})` },
          { key: 'expired', label: `Expired (${counts.expiredCount})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              filter === tab.key
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {loading ? (
        <LoadingSpinner label="Checking expiry alerts..." />
      ) : filteredList.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-card">
          <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-emerald-500" />
          <h3 className="text-base font-bold text-slate-900">All caught up!</h3>
          <p className="mt-1 text-sm text-slate-500">
            No notifications match this filter right now.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredList.map((item) => {
            const isExpired = item.NotificationType === 'expired';
            return (
              <div
                key={item._id}
                className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 transition ${
                  item.IsRead
                    ? 'border-slate-200/80 bg-white opacity-80'
                    : isExpired
                    ? 'border-rose-200 bg-rose-50/40 shadow-card'
                    : 'border-amber-200 bg-amber-50/40 shadow-card'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isExpired ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'
                    }`}
                  >
                    {isExpired ? <XCircle className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                          isExpired ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {isExpired ? 'Expired Warning' : 'Expiring Soon'}
                      </span>
                      {!item.IsRead && (
                        <span className="h-2 w-2 rounded-full bg-emerald-500" title="Unread" />
                      )}
                      {item.ProductId?.Category && (
                        <span className="text-xs text-slate-500">• {item.ProductId.Category}</span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{item.Message}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/inventory?status=${isExpired ? 'Expired' : 'Expiring%20Soon'}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Inspect
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  {!item.IsRead && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(item._id)}
                      className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      Mark as Read
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
