import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Leaf, Loader2, Lock, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import AlertBanner from '../components/AlertBanner';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [Email, setEmail] = useState('');
  const [Password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(Email, Password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await login('demo@expiryalert.io', 'Password123!');
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.message ||
          'Demo account not seeded yet. Run `npm run seed` in backend or create a new account.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left Brand Showcase */}
      <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <Leaf className="h-6 w-6 text-emerald-200" />
          </div>
          <span className="text-xl font-extrabold tracking-tight">ExpiryAlert</span>
        </div>

        <div className="max-w-md space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-100">
            <Sparkles className="h-3.5 w-3.5" />
            Smart Inventory & Wastage Control
          </span>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Never let fresh inventory go to waste again.
          </h1>
          <p className="text-base leading-relaxed text-emerald-100/90">
            Track expiry dates in real time, scan product barcodes with your camera, receive timely alerts, and visualize monthly inventory trends.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-xs text-emerald-100">
          <div>
            <p className="text-lg font-bold text-white">ZXing</p>
            <p className="opacity-80">Live Barcode Scan</p>
          </div>
          <div>
            <p className="text-lg font-bold text-white">Auto Alerts</p>
            <p className="opacity-80">7-Day Early Warning</p>
          </div>
          <div>
            <p className="text-lg font-bold text-white">Chart.js</p>
            <p className="opacity-80">Wastage Analytics</p>
          </div>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6 rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
          <div className="space-y-1.5">
            <div className="mb-4 flex items-center gap-2 lg:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Leaf className="h-4 w-4" />
              </div>
              <span className="text-lg font-extrabold text-slate-900">ExpiryAlert</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Welcome back</h2>
            <p className="text-sm text-slate-500">Sign in to manage your product inventory</p>
          </div>

          {error && <AlertBanner type="error" message={error} />}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={Email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@store.com"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={Password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              Sign In
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-slate-400">Or quick demo</span>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleDemoLogin}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 py-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
          >
            <Sparkles className="h-4 w-4" />
            Sign In with Demo Store Account
          </button>

          <p className="text-center text-xs text-slate-500">
            Don’t have an account?{' '}
            <Link to="/register" className="font-semibold text-emerald-600 hover:text-emerald-700">
              Create free account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
