import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Activity, Users, AlertTriangle, Clock, TrendingUp, ArrowUpRight, Info } from 'lucide-react';
import IllustrativeBadge from '../components/IllustrativeBadge';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';

interface DashboardData {
  kpis: { totalSignals: number; totalRoles: number; skillsWithGaps: number; awaitingReview: number };
  demandBySector: { name: string; value: number }[];
  demandByRole: { name: string; value: number }[];
  demandByDistrict: { name: string; value: number }[];
  recentChanges: { text: string; date: string; type: string }[];
  seedFreshnessDate: string;
}

const COLORS = ['#0d9488', '#0891b2', '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b'];

export default function Overview() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/dashboard');
      if (!res.ok) throw new Error('Failed to load dashboard');
      setData(await res.json());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;
  if (!data) return null;

  const kpiCards = [
    { label: 'Job-posting signals analyzed', value: data.kpis.totalSignals, icon: Activity, color: 'teal' },
    { label: 'Roles tracked', value: data.kpis.totalRoles, icon: Users, color: 'blue' },
    { label: 'Skills with potential gaps', value: data.kpis.skillsWithGaps, icon: AlertTriangle, color: 'amber' },
    { label: 'Recommendations awaiting review', value: data.kpis.awaitingReview, icon: Clock, color: 'rose' },
  ];

  const colorMap: Record<string, string> = {
    teal: 'bg-teal-50 text-teal-700',
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-amber-50 text-amber-700',
    rose: 'bg-rose-50 text-rose-700',
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Overview</h1>
          <p className="text-sm text-slate-500 mt-1">Labour-market intelligence dashboard — Vadodara, Gujarat focus</p>
        </div>
        <IllustrativeBadge text="Illustrative sample data — not market-wide estimates" />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card p-5">
              <div className="flex items-start justify-between">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorMap[kpi.color]}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-800">{kpi.value}</p>
              <p className="text-sm text-slate-500 mt-1">{kpi.label}</p>
            </div>
          );
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Demand by Sector</h2>
            <IllustrativeBadge />
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.demandBySector}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13px' }}
                  formatter={(value: number) => [`${value} sample signals`, 'Count']}
                />
                <Bar dataKey="value" fill="#0d9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <p className="text-xs text-slate-400 mt-3 flex items-center gap-1">
              <Info className="w-3 h-3" /> Sample counts are not regional market estimates
            </p>
          </div>
        </div>

        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Demand by Role</h2>
            <IllustrativeBadge />
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={data.demandByRole}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) => `${name.slice(0, 12)} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {data.demandByRole.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13px' }}
                  formatter={(value: number) => [`${value} signals`, 'Sample count']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* What Changed + Trending */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-slate-800">What changed?</h2>
            <p className="text-xs text-slate-500 mt-1">Sample-based activity, not comprehensive market tracking</p>
          </div>
          <div className="card-body">
            <div className="space-y-3">
              {data.recentChanges.map((change, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-slate-50">
                  <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                    change.type === 'demand' ? 'bg-teal-500' :
                    change.type === 'gap' ? 'bg-amber-500' :
                    change.type === 'validation' ? 'bg-blue-500' : 'bg-slate-400'
                  }`} />
                  <div>
                    <p className="text-sm text-slate-700">{change.text}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{change.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-slate-800">Trending Roles</h2>
            <IllustrativeBadge />
          </div>
          <div className="card-body">
            <div className="space-y-3">
              {[
                { role: 'EV Technician', trend: 'Rising', detail: 'Battery diagnostics, powertrain skills in demand', color: 'emerald' },
                { role: 'Solar PV Installer', trend: 'Rising', detail: 'Panel installation, inverter configuration growing', color: 'emerald' },
                { role: 'AI Data Annotator', trend: 'Emerging', detail: 'Data labeling, image annotation new signals', color: 'blue' },
                { role: 'Diesel Mechanic', trend: 'Declining', detail: 'Legacy trade — consider EV module transition', color: 'amber' },
              ].map((item) => (
                <div key={item.role} className="flex items-center justify-between p-3 rounded-lg border border-slate-100">
                  <div>
                    <p className="text-sm font-medium text-slate-700">{item.role}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.detail}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    item.color === 'emerald' ? 'bg-emerald-50 text-emerald-700' :
                    item.color === 'blue' ? 'bg-blue-50 text-blue-700' :
                    'bg-amber-50 text-amber-700'
                  }`}>
                    {item.trend}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Limitations note */}
      <div className="card p-5 bg-slate-50 border-slate-200">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-slate-600">Demo limitations</p>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              All data shown is illustrative sample data seeded for demonstration purposes. Sample counts do not represent regional market estimates or official statistics.
              This platform is designed to connect demand evidence to curriculum decisions — all recommendations require human review before implementation.
              No automated changes to courses or seat allocations are made.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
