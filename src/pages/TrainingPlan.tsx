import { useState, useEffect } from 'react';
import { Plus, Download, AlertTriangle, Info, Save, Trash2, X } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import IllustrativeBadge from '../components/IllustrativeBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';

interface TrainingPlan {
  id: number;
  district_id: number;
  role_id: number;
  course_id: number;
  proposed_seats: number;
  trainer_capacity: number;
  equipment_status: string;
  employer_validation_status: string;
  evidence_note: string;
  planning_period: string;
  role_name: string;
  course_name: string;
  district_name: string;
  capacity_warning: boolean;
}

interface District { id: number; name: string; }
interface Role { id: number; name: string; }
interface Course { id: number; name: string; }

export default function TrainingPlan() {
  const [plans, setPlans] = useState<TrainingPlan[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingPlan, setEditingPlan] = useState<Partial<TrainingPlan> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [planRes, distRes, roleRes, courseRes] = await Promise.all([
        fetch('/api/training-plans'),
        fetch('/api/districts'),
        fetch('/api/roles'),
        fetch('/api/courses'),
      ]);
      if (!planRes.ok) throw new Error('Failed to load plans');
      setPlans(await planRes.json());
      setDistricts(await distRes.json());
      setRoles(await roleRes.json());
      setCourses(await courseRes.json());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const savePlan = async () => {
    if (!editingPlan) return;
    try {
      const method = isNew ? 'POST' : 'PUT';
      const res = await fetch('/api/training-plans', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingPlan),
      });
      if (res.ok) {
        setEditingPlan(null);
        fetchData();
      }
    } catch (err) {
      console.error('Save failed:', err);
    }
  };

  const deletePlan = async (id: number) => {
    try {
      const res = await fetch('/api/training-plans', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setDeleteId(null);
        fetchData();
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const exportCSV = async () => {
    try {
      const res = await fetch('/api/export-plan');
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'kaushal-setu-training-plan-illustrative.csv';
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  const openNew = () => {
    setIsNew(true);
    setEditingPlan({
      district_id: districts[0]?.id || 1,
      role_id: roles[0]?.id || 1,
      course_id: courses[0]?.id || 1,
      proposed_seats: 30,
      trainer_capacity: 3,
      equipment_status: 'Adequate',
      employer_validation_status: 'Pending',
      evidence_note: '',
      planning_period: 'Q1 2027',
    });
  };

  const openEdit = (plan: TrainingPlan) => {
    setIsNew(false);
    setEditingPlan({ ...plan });
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Training Plan</h1>
          <p className="text-sm text-slate-500 mt-1">District-level seat allocation, capacity and equipment planning</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="btn-secondary">
            <Download className="w-4 h-4" /> Download CSV
          </button>
          <button onClick={openNew} className="btn-primary">
            <Plus className="w-4 h-4" /> Add Row
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-lg">
        <Info className="w-4 h-4 text-amber-600 flex-shrink-0" />
        <span className="text-xs text-amber-700">
          All planning data is illustrative. Seat changes require human review and employer validation. Warnings flag when proposed seats exceed trainer/equipment capacity (15 seats per trainer assumed).
        </span>
      </div>

      {/* Plans table */}
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">District Training Plans</h2>
          <div className="flex items-center gap-2">
            <IllustrativeBadge />
            <span className="text-xs text-slate-500">{plans.length} rows</span>
          </div>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>District</th>
                <th>Role / Course</th>
                <th>Proposed Seats</th>
                <th>Trainer Capacity</th>
                <th>Equipment</th>
                <th>Employer Validation</th>
                <th>Evidence Note</th>
                <th>Period</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {plans.map(plan => (
                <tr key={plan.id} className={plan.capacity_warning ? 'bg-amber-50/50' : ''}>
                  <td className="font-medium text-slate-700">{plan.district_name}</td>
                  <td>
                    <div className="text-sm">{plan.role_name}</div>
                    <div className="text-xs text-slate-500">{plan.course_name}</div>
                  </td>
                  <td className="font-mono font-semibold">{plan.proposed_seats}</td>
                  <td className="font-mono">{plan.trainer_capacity}</td>
                  <td>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      plan.equipment_status === 'Adequate' ? 'bg-emerald-50 text-emerald-700' :
                      plan.equipment_status === 'Needs upgrade' ? 'bg-amber-50 text-amber-700' :
                      'bg-rose-50 text-rose-700'
                    }`}>{plan.equipment_status}</span>
                  </td>
                  <td><StatusBadge status={plan.employer_validation_status} /></td>
                  <td className="text-xs text-slate-500 max-w-[150px] truncate">{plan.evidence_note}</td>
                  <td className="text-xs">{plan.planning_period}</td>
                  <td>
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(plan)} className="p-1.5 rounded hover:bg-slate-100" aria-label="Edit plan">
                        <Save className="w-3.5 h-3.5 text-slate-500" />
                      </button>
                      <button onClick={() => setDeleteId(plan.id)} className="p-1.5 rounded hover:bg-rose-50" aria-label="Delete plan">
                        <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      </button>
                    </div>
                  </td>
                  {plan.capacity_warning && (
                    <td colSpan={9} className="!py-1 !px-4">
                      <div className="flex items-center gap-1 text-xs text-amber-700">
                        <AlertTriangle className="w-3 h-3" /> Capacity warning: seats may exceed trainer/equipment capacity
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit/Add Modal */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setEditingPlan(null)} />
          <div className="relative bg-white rounded-xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800">{isNew ? 'Add Training Plan Row' : 'Edit Training Plan'}</h3>
              <button onClick={() => setEditingPlan(null)} className="p-1 rounded hover:bg-slate-100">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-600 block mb-1">District</label>
                <select
                  value={editingPlan.district_id || ''}
                  onChange={e => setEditingPlan({ ...editingPlan, district_id: parseInt(e.target.value) })}
                  className="select-field w-full"
                >
                  {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-slate-600 block mb-1">Role</label>
                <select
                  value={editingPlan.role_id || ''}
                  onChange={e => setEditingPlan({ ...editingPlan, role_id: parseInt(e.target.value) })}
                  className="select-field w-full"
                >
                  {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-slate-600 block mb-1">Course</label>
                <select
                  value={editingPlan.course_id || ''}
                  onChange={e => setEditingPlan({ ...editingPlan, course_id: parseInt(e.target.value) })}
                  className="select-field w-full"
                >
                  {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-600 block mb-1">Proposed Seats</label>
                  <input
                    type="number"
                    value={editingPlan.proposed_seats || 0}
                    onChange={e => setEditingPlan({ ...editingPlan, proposed_seats: parseInt(e.target.value) || 0 })}
                    className="input-field"
                    min={0}
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-600 block mb-1">Trainer Capacity</label>
                  <input
                    type="number"
                    value={editingPlan.trainer_capacity || 0}
                    onChange={e => setEditingPlan({ ...editingPlan, trainer_capacity: parseInt(e.target.value) || 0 })}
                    className="input-field"
                    min={0}
                  />
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-600 block mb-1">Equipment Status</label>
                <select
                  value={editingPlan.equipment_status || 'Adequate'}
                  onChange={e => setEditingPlan({ ...editingPlan, equipment_status: e.target.value })}
                  className="select-field w-full"
                >
                  <option value="Adequate">Adequate</option>
                  <option value="Needs upgrade">Needs upgrade</option>
                  <option value="Insufficient">Insufficient</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-slate-600 block mb-1">Employer Validation Status</label>
                <select
                  value={editingPlan.employer_validation_status || 'Pending'}
                  onChange={e => setEditingPlan({ ...editingPlan, employer_validation_status: e.target.value })}
                  className="select-field w-full"
                >
                  <option value="Pending">Pending</option>
                  <option value="Validated">Validated</option>
                  <option value="Questioned">Questioned</option>
                  <option value="Not required">Not required</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-slate-600 block mb-1">Evidence Note</label>
                <input
                  type="text"
                  value={editingPlan.evidence_note || ''}
                  onChange={e => setEditingPlan({ ...editingPlan, evidence_note: e.target.value })}
                  className="input-field"
                  placeholder="Brief evidence summary..."
                />
              </div>
              <div>
                <label className="text-sm text-slate-600 block mb-1">Planning Period</label>
                <input
                  type="text"
                  value={editingPlan.planning_period || ''}
                  onChange={e => setEditingPlan({ ...editingPlan, planning_period: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Q1 2027"
                />
              </div>
              {(editingPlan.proposed_seats || 0) > (editingPlan.trainer_capacity || 0) * 15 && (
                <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span className="text-xs text-amber-700">Warning: Proposed seats exceed trainer capacity (15 seats per trainer)</span>
                </div>
              )}
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setEditingPlan(null)} className="btn-secondary">Cancel</button>
              <button onClick={savePlan} className="btn-primary">{isNew ? 'Add' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      <ConfirmDialog
        open={deleteId !== null}
        title="Delete plan row"
        message="Are you sure you want to remove this training plan row? This is a demo action."
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={() => deleteId && deletePlan(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
