import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Clock,
  Package,
  Plus,
  QrCode,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { productService } from '../services/productService';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import ProductImage from '../components/ProductImage';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const DOUGHNUT_COLORS = [
  '#059669',
  '#10b981',
  '#34d399',
  '#0d9488',
  '#14b8a6',
  '#f59e0b',
  '#64748b',
  '#84cc16',
  '#06b6d4',
  '#94a3b8',
];

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { refreshTrigger, triggerGlobalRefresh, openAddProduct, openScanner } = useOutletContext();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [refreshTrigger]);

  const handleLoadSampleData = async () => {
    setSeeding(true);
    try {
      await productService.seedSampleProducts();
      triggerGlobalRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your dashboard analytics..." />;
  }

  if (error) {
    return <AlertBanner type="error" title="Could not load dashboard" message={error} />;
  }

  const summary = stats?.summary || {};
  const categoryDist = stats?.categoryDistribution || [];
  const monthlyStats = stats?.monthlyExpiryStats || [];

  const categoryChartData = {
    labels: categoryDist.map((c) => c.category),
    datasets: [
      {
        data: categoryDist.map((c) => c.count),
        backgroundColor: DOUGHNUT_COLORS.slice(0, categoryDist.length),
        borderColor: '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  const monthlyChartData = {
    labels: monthlyStats.map((m) => m.label),
    datasets: [
      {
        label: 'Fresh',
        data: monthlyStats.map((m) => m.fresh),
        backgroundColor: '#10b981',
        borderRadius: 6,
      },
      {
        label: 'Expiring Soon',
        data: monthlyStats.map((m) => m.expiringSoon),
        backgroundColor: '#f59e0b',
        borderRadius: 6,
      },
      {
        label: 'Expired',
        data: monthlyStats.map((m) => m.expired),
        backgroundColor: '#f43f5e',
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Inventory Dashboard</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Real-time overview of product freshness, upcoming expirations, and stock distribution
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openScanner}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <QrCode className="h-4 w-4 text-emerald-600" />
            Scan Barcode
          </button>
          <button
            type="button"
            onClick={() => openAddProduct('')}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* Expiry Alert Banner */}
      {(summary.expiringSoonCount > 0 || summary.expiredCount > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50 via-white to-rose-50 p-4 shadow-card">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                Action Required: {summary.expiringSoonCount} expiring soon &amp; {summary.expiredCount} expired
              </p>
              <p className="text-xs text-slate-600">
                Review products within 7 days of expiry to minimize stock wastage.
              </p>
            </div>
          </div>
          <Link
            to="/notifications"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            View Alerts
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Empty State Helper */}
      {summary.totalProducts === 0 && (
        <div className="rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/50 p-8 text-center">
          <Package className="mx-auto mb-3 h-10 w-10 text-emerald-600" />
          <h3 className="text-base font-bold text-slate-900">Your inventory is currently empty</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Add products manually, scan a barcode with your camera, or load 12 sample products to explore ExpiryAlert.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => openAddProduct('')}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              Add First Product
            </button>
            <button
              type="button"
              disabled={seeding}
              onClick={handleLoadSampleData}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
            >
              <Sparkles className="h-4 w-4" />
              {seeding ? 'Loading Samples...' : 'Load Sample Products'}
            </button>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Products"
          value={summary.totalProducts ?? 0}
          subtitle={`${summary.totalQuantity ?? 0} total units tracked`}
          icon={Package}
          accent="slate"
          onClick={() => navigate('/inventory')}
        />
        <StatCard
          title="Fresh Products"
          value={summary.freshCount ?? 0}
          subtitle="More than 7 days remaining"
          icon={CheckCircle2}
          accent="emerald"
          onClick={() => navigate('/inventory?status=Fresh')}
        />
        <StatCard
          title="Expiring Soon"
          value={summary.expiringSoonCount ?? 0}
          subtitle={`${summary.expiringQuantity ?? 0} units within 7 days`}
          icon={Clock}
          accent="amber"
          onClick={() => navigate('/inventory?status=Expiring%20Soon')}
        />
        <StatCard
          title="Expired Products"
          value={summary.expiredCount ?? 0}
          subtitle={`${summary.wastageRate ?? 0}% wastage rate`}
          icon={XCircle}
          accent="rose"
          onClick={() => navigate('/inventory?status=Expired')}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Monthly Expiry Statistics */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Monthly Expiry Statistics</h2>
              <p className="text-xs text-slate-500">Product expirations grouped by month &amp; status</p>
            </div>
            <Link to="/analytics" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">
              Full Report →
            </Link>
          </div>
          <div className="h-64">
            <Bar
              data={monthlyChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } },
                },
                scales: {
                  x: { grid: { display: false } },
                  y: { beginAtZero: true, ticks: { stepSize: 1, precision: 0 } },
                },
              }}
            />
          </div>
        </div>

        {/* Category Distribution */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card lg:col-span-2">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Category Distribution</h2>
            <p className="text-xs text-slate-500">Inventory breakdown across categories</p>
          </div>
          {categoryDist.length > 0 ? (
            <div className="h-64">
              <Doughnut
                data={categoryChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '62%',
                  plugins: {
                    legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, font: { size: 11 } } },
                  },
                }}
              />
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              No category data yet
            </div>
          )}
        </div>
      </div>

      {/* Product Lists Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Products Expiring Soon */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <h2 className="text-sm font-bold text-slate-900">Expiring Soon</h2>
            </div>
            <Link
              to="/inventory?status=Expiring%20Soon"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              View all
            </Link>
          </div>

          {stats?.expiringSoonList?.length > 0 ? (
            <div className="space-y-3">
              {stats.expiringSoonList.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3 transition hover:bg-slate-50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <ProductImage src={item.Image} alt={item.ProductName} category={item.Category} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{item.ProductName}</p>
                      <p className="text-xs text-slate-500">
                        Qty {item.Quantity} · {formatDate(item.ExpiryDate)}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={item.expiryStatus} daysRemaining={item.daysRemaining} />
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-xs text-slate-400">No items expiring in the next 7 days.</p>
          )}
        </div>

        {/* Expired Products */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                <XCircle className="h-4 w-4" />
              </span>
              <h2 className="text-sm font-bold text-slate-900">Expired Products</h2>
            </div>
            <Link
              to="/inventory?status=Expired"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              View all
            </Link>
          </div>

          {stats?.expiredList?.length > 0 ? (
            <div className="space-y-3">
              {stats.expiredList.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-rose-100/70 bg-rose-50/30 p-3 transition hover:bg-rose-50/60"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <ProductImage src={item.Image} alt={item.ProductName} category={item.Category} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{item.ProductName}</p>
                      <p className="text-xs text-slate-500">
                        Qty {item.Quantity} · {formatDate(item.ExpiryDate)}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={item.expiryStatus} daysRemaining={item.daysRemaining} />
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-xs text-slate-400">Zero expired products. Great job!</p>
          )}
        </div>

        {/* Recently Added Products */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <Package className="h-4 w-4" />
              </span>
              <h2 className="text-sm font-bold text-slate-900">Recently Added</h2>
            </div>
            <Link to="/inventory" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">
              All items
            </Link>
          </div>

          {stats?.recentlyAdded?.length > 0 ? (
            <div className="space-y-3">
              {stats.recentlyAdded.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3 transition hover:bg-slate-50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <ProductImage src={item.Image} alt={item.ProductName} category={item.Category} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{item.ProductName}</p>
                      <p className="truncate text-xs text-slate-500">
                        {item.Category} · Qty {item.Quantity}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={item.expiryStatus} daysRemaining={item.daysRemaining} />
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-xs text-slate-400">No products added yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
