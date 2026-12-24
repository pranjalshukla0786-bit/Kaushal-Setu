import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MapPin, Filter, Info, RotateCcw } from 'lucide-react';
import IllustrativeBadge from '../components/IllustrativeBadge';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';

interface DemandSignal {
  id: number;
  role_id: number;
  skill_id: number;
  district_id: number;
  sample_count: number;
  proficiency: string;
  source_type: string;
  observation_date: string;
  evidence_quality: string;
  role_name: string;
  role_sector: string;
  skill_name: string;
  skill_category: string;
  district_name: string;
}

interface District {
  id: number;
  name: string;
  state: string;
  region: string;
}

interface Role {
  id: number;
  name: string;
  sector: string;
}

const GUJARAT_DISTRICTS = [
  { name: 'Vadodara', x: 55, y: 55, featured: true },
  { name: 'Ahmedabad', x: 40, y: 35, featured: true },
  { name: 'Surat', x: 50, y: 80, featured: true },
  { name: 'Rajkot', x: 20, y: 45, featured: true },
  { name: 'Gandhinagar', x: 42, y: 28, featured: false },
  { name: 'Bharuch', x: 55, y: 70, featured: true },
  { name: 'Anand', x: 48, y: 50, featured: true },
  { name: 'Mehsana', x: 35, y: 22, featured: true },
  { name: 'Bhavnagar', x: 25, y: 60, featured: true },
  { name: 'Jamnagar', x: 12, y: 38, featured: true },
];

export default function Demand() {
  const [signals, setSignals] = useState<DemandSignal[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterDistrict, setFilterDistrict] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [sigRes, distRes, roleRes] = await Promise.all([
        fetch('/api/demand'),
        fetch('/api/districts'),
        fetch('/api/roles'),
      ]);
      if (!sigRes.ok || !distRes.ok || !roleRes.ok) throw new Error('Failed to load data');
      setSignals(await sigRes.json());
      setDistricts(await distRes.json());
      setRoles(await roleRes.json());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredSignals = signals.filter(s => {
    if (filterRole && s.role_id !== parseInt(filterRole)) return false;
    if (filterDistrict && s.district_id !== parseInt(filterDistrict)) return false;
    return true;
  });

  const demandByDistrict = GUJARAT_DISTRICTS.map(d => {
    const count = filteredSignals
      .filter(s => s.district_name === d.name)
      .reduce((sum, s) => sum + s.sample_count, 0);
    return { name: d.name, value: count };
  }).filter(d => d.value > 0);

  const resetFilters = () => {
    setFilterRole('');
    setFilterDistrict('');
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Demand Signals</h1>
          <p className="text-sm text-slate-500 mt-1">Role, skill, location and time-based demand evidence</p>
        </div>
        <IllustrativeBadge text="Illustrative sample observations" />
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={filterRole}
            onChange={e => setFilterRole(e.target.value)}
            className="select-field"
            aria-label="Filter by role"
          >
            <option value="">All roles</option>
            {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <select
            value={filterDistrict}
            onChange={e => setFilterDistrict(e.target.value)}
            className="select-field"
            aria-label="Filter by district"
          >
            <option value="">All districts</option>
            {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <button onClick={resetFilters} className="btn-secondary btn-sm">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Map view + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* District map-style view */}
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Gujarat District View</h2>
            <IllustrativeBadge />
          </div>
          <div className="card-body">
            <div className="relative w-full aspect-square max-w-md mx-auto bg-gradient-to-br from-teal-50 to-slate-50 rounded-xl border border-slate-200 overflow-hidden">
              {/* Simplified Gujarat outline */}
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <path
                  d="M5,20 L15,10 L30,8 L45,5 L55,10 L60,20 L65,30 L70,45 L68,60 L65,75 L60,85 L50,92 L40,88 L30,80 L20,70 L15,55 L10,40 L5,30 Z"
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="0.5"
                  strokeDasharray="2,2"
                />
                {GUJARAT_DISTRICTS.map((d) => {
                  const signal = demandByDistrict.find(dd => dd.name === d.name);
                  const intensity = signal ? Math.min(signal.value / 20, 1) : 0;
                  const radius = 2 + intensity * 4;
                  return (
                    <g key={d.name}>
                      <circle
                        cx={d.x}
                        cy={d.y}
                        r={radius}
                        fill={d.featured ? `rgba(13, 148, 136, ${0.3 + intensity * 0.7})` : `rgba(100, 116, 139, ${0.2 + intensity * 0.5})`}
                        stroke={d.featured ? '#0d9488' : '#64748b'}
                        strokeWidth="0.5"
                      />
                      <text
                        x={d.x}
                        y={d.y + radius + 3}
                        textAnchor="middle"
                        fontSize="2.5"
                        fill="#475569"
                        fontWeight={d.featured ? '600' : '400'}
                      >
                        {d.name}
                      </text>
                      {signal && (
                        <text
                          x={d.x}
                          y={d.y - radius - 1}
                          textAnchor="middle"
                          fontSize="2"
                          fill="#0d9488"
                          fontWeight="600"
                        >
                          {signal.value}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
              <div className="absolute bottom-2 left-2 text-xs text-slate-400 bg-white/80 px-2 py-1 rounded">
                Illustrative markers — not geographic precision
              </div>
            </div>
          </div>
        </div>

        {/* Demand chart */}
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Demand by District</h2>
            <IllustrativeBadge />
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={demandByDistrict} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} stroke="#64748b" width={80} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13px' }}
                  formatter={(value: number) => [`${value} sample signals`, 'Count']}
                />
                <Bar dataKey="value" fill="#0d9488" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Demand signals table */}
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Demand Signal Details</h2>
          <span className="text-xs text-slate-500">{filteredSignals.length} records</span>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Skill</th>
                <th>Role</th>
                <th>Sampled Measure</th>
                <th>Proficiency</th>
                <th>Location</th>
                <th>Source Type</th>
                <th>Observation Date</th>
                <th>Evidence Quality</th>
              </tr>
            </thead>
            <tbody>
              {filteredSignals.map(s => (
                <tr key={s.id}>
                  <td className="font-medium text-slate-700">{s.skill_name}</td>
                  <td>{s.role_name}</td>
                  <td className="font-mono text-teal-700">{s.sample_count}</td>
                  <td>{s.proficiency}</td>
                  <td>{s.district_name}</td>
                  <td><span className="text-xs px-2 py-0.5 bg-slate-100 rounded-full">{s.source_type}</span></td>
                  <td className="text-slate-500">{s.observation_date}</td>
                  <td>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      s.evidence_quality === 'High' ? 'bg-emerald-50 text-emerald-700' :
                      s.evidence_quality === 'Moderate' ? 'bg-amber-50 text-amber-700' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {s.evidence_quality}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-slate-100">
          <p className="text-xs text-slate-400 flex items-center gap-1">
            <Info className="w-3 h-3" /> Distinguishes sample observations from market-wide demand. Source types are illustrative.
          </p>
        </div>
      </div>
    </div>
  );
}
