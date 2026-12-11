import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { AlertTriangle, BarChart3, CheckCircle2, Layers, TrendingDown, XCircle } from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

const PALETTE = [
  '#059669',
  '#10b981',
  '#34d399',
  '#0d9488',
  '#f59e0b',
  '#0284c7',
  '#84cc16',
  '#64748b',
  '#06b6d4',
  '#94a3b8',
];

export default function AnalyticsPage() {
  const { refreshTrigger } = useOutletContext();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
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
    load();
  }, [refreshTrigger]);

  if (loading) {
    return <LoadingSpinner label="Generating inventory & wastage analytics..." />;
  }

  if (error) {
    return <AlertBanner type="error" title="Analytics Error" message={error} />;
  }

  const summary = stats?.summary || {};
  const categoryDist = stats?.categoryDistribution || [];
  const monthlyStats = stats?.monthlyExpiryStats || [];

  const categoryChartData = {
    labels: categoryDist.map((c) => c.category),
    datasets: [
      {
        label: 'Products',
        data: categoryDist.map((c) => c.count),
        backgroundColor: PALETTE.slice(0, categoryDist.length),
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const monthlyTrendData = {
    labels: monthlyStats.map((m) => m.label),
    datasets: [
      {
        label: 'Fresh',
        data: monthlyStats.map((m) => m.fresh),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.12)',
        fill: true,
        tension: 0.35,
      },
      {
        label: 'Expiring Soon',
        data: monthlyStats.map((m) => m.expiringSoon),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.12)',
        fill: true,
        tension: 0.35,
      },
      {
        label: 'Expired',
        data: monthlyStats.map((m) => m.expired),
        borderColor: '#f43f5e',
        backgroundColor: 'rgba(244, 63, 94, 0.12)',
        fill: true,
        tension: 0.35,
      },
    ],
  };

  const wastageByCategoryData = {
    labels: categoryDist.map((c) => c.category),
    datasets: [
      {
        label: 'Active (Fresh + Expiring)',
        data: categoryDist.map((c) => c.count - c.expiredCount),
        backgroundColor: '#10b981',
        borderRadius: 6,
      },
      {
        label: 'Expired (Wastage)',
        data: categoryDist.map((c) => c.expiredCount),
        backgroundColor: '#f43f5e',
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Analytics &amp; Reports</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Visualize category distribution, monthly expiry trends, and wastage reduction metrics
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Inventory"
          value={summary.totalProducts ?? 0}
          subtitle={`${summary.totalQuantity ?? 0} total stock units`}
          icon={Layers}
          accent="slate"
        />
        <StatCard
          title="Expiring Products"
          value={summary.expiringSoonCount ?? 0}
          subtitle={`${summary.expiringQuantity ?? 0} units need attention`}
          icon={AlertTriangle}
          accent="amber"
        />
        <StatCard
          title="Expired Products"
          value={summary.expiredCount ?? 0}
          subtitle={`${summary.expiredQuantity ?? 0} expired units`}
          icon={XCircle}
          accent="rose"
        />
        <StatCard
          title="Wastage Rate"
          value={`${summary.wastageRate ?? 0}%`}
          subtitle={
            (summary.wastageRate ?? 0) <= 10 ? 'Healthy inventory control' : 'High wastage — prioritize rotation'
          }
          icon={TrendingDown}
          accent={(summary.wastageRate ?? 0) <= 10 ? 'emerald' : 'rose'}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Monthly Expiry Trends */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Monthly Expiry Trends</h2>
            <p className="text-xs text-slate-500">6-month window of expiring and expired products</p>
          </div>
          <div className="h-72">
            <Line
              data={monthlyTrendData}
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

        {/* Category-wise Distribution */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Category-Wise Distribution</h2>
            <p className="text-xs text-slate-500">Share of tracked products per category</p>
          </div>
          {categoryDist.length > 0 ? (
            <div className="h-72">
              <Doughnut
                data={categoryChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '58%',
                  plugins: {
                    legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, font: { size: 11 } } },
                  },
                }}
              />
            </div>
          ) : (
            <div className="flex h-72 items-center justify-center text-sm text-slate-400">No data available</div>
          )}
        </div>
      </div>

      {/* Product Wastage Statistics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card lg:col-span-3">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-600" />
            <div>
              <h2 className="text-base font-bold text-slate-900">Product Wastage Statistics by Category</h2>
              <p className="text-xs text-slate-500">Comparison of active stock vs expired items</p>
            </div>
          </div>
          {categoryDist.length > 0 ? (
            <div className="h-72">
              <Bar
                data={wastageByCategoryData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } },
                  },
                  scales: {
                    x: { stacked: true, grid: { display: false } },
                    y: { stacked: true, beginAtZero: true, ticks: { stepSize: 1, precision: 0 } },
                  },
                }}
              />
            </div>
          ) : (
            <div className="flex h-72 items-center justify-center text-sm text-slate-400">No data available</div>
          )}
        </div>

        {/* Category Summary Table */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card lg:col-span-2">
          <h2 className="mb-4 text-base font-bold text-slate-900">Category Wastage Breakdown</h2>
          {categoryDist.length > 0 ? (
            <div className="space-y-3">
              {categoryDist.map((cat) => {
                const catWaste = cat.count > 0 ? Math.round((cat.expiredCount / cat.count) * 100) : 0;
                return (
                  <div key={cat.category} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                      <span>{cat.category}</span>
                      <span>
                        {cat.count} items ({cat.quantity} units)
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1 text-amber-600">
                        {cat.expiringCount} expiring
                      </span>
                      <span className={cat.expiredCount > 0 ? 'font-semibold text-rose-600' : 'text-emerald-600'}>
                        {cat.expiredCount > 0 ? (
                          `${cat.expiredCount} expired (${catWaste}%)`
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" /> 0% waste
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="py-10 text-center text-xs text-slate-400">Add products to view category breakdown.</p>
          )}
        </div>
      </div>
    </div>
  );
}
