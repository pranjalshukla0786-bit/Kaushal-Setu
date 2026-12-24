import { useState, useEffect } from 'react';
import { Search, Filter, Info, RotateCcw, Send, Check, X, MessageSquare, Edit3, HelpCircle } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import IllustrativeBadge from '../components/IllustrativeBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';

interface SkillGap {
  id: number;
  role_name: string;
  role_sector: string;
  skill_name: string;
  skill_category: string;
  district_name: string;
  sample_demand: number;
  proficiency: string;
  coverage_level: string;
  gap_score: number;
  status: string;
  nsqf_level: number | null;
  qualification_name: string;
  related_courses: string[];
  source_type: string;
  observation_date: string;
  evidence_quality: string;
}

interface Recommendation {
  id: number;
  role_id: number;
  skill_id: number;
  course_id: number;
  district_id: number;
  suggested_change: string;
  evidence: string;
  source_type: string;
  source_date: string;
  confidence: string;
  status: string;
  comments: { text: string; timestamp: string }[];
  created_at: string;
  role_name: string;
  skill_name: string;
  course_name: string;
  district_name: string;
}

export default function SkillGaps() {
  const [gaps, setGaps] = useState<SkillGap[]>([]);
  const [recommendations, setRecs] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [confirmAction, setConfirmAction] = useState<{ id: number; action: string; status: string } | null>(null);
  const [editingRec, setEditingRec] = useState<Recommendation | null>(null);
  const [editText, setEditText] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentingId, setCommentingId] = useState<number | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [gapRes, recRes] = await Promise.all([
        fetch('/api/skill-gaps'),
        fetch('/api/recommendations'),
      ]);
      if (!gapRes.ok || !recRes.ok) throw new Error('Failed to load data');
      setGaps(await gapRes.json());
      setRecs(await recRes.json());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredGaps = gaps.filter(g => {
    if (search && !`${g.role_name} ${g.skill_name} ${g.district_name}`.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus && g.status !== filterStatus) return false;
    if (filterRole && g.role_name !== filterRole) return false;
    return true;
  });

  const uniqueRoles = [...new Set(gaps.map(g => g.role_name))];

  const updateRecStatus = async (id: number, status: string) => {
    try {
      const res = await fetch('/api/recommendations', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error('Update failed:', err);
    }
  };

  const updateRecText = async (id: number, field: string, value: string) => {
    try {
      const res = await fetch('/api/recommendations', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, [field]: value }),
      });
      if (res.ok) {
        setEditingRec(null);
        fetchData();
      }
    } catch (err) {
      console.error('Update failed:', err);
    }
  };

  const addComment = async (id: number) => {
    if (!commentText.trim()) return;
    try {
      const res = await fetch('/api/recommendations', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, comment: commentText }),
      });
      if (res.ok) {
        setCommentText('');
        setCommentingId(null);
        fetchData();
      }
    } catch (err) {
      console.error('Comment failed:', err);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setFilterStatus('');
    setFilterRole('');
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Skill Gaps & Recommendations</h1>
          <p className="text-sm text-slate-500 mt-1">Identify potential gaps and manage curriculum recommendations</p>
        </div>
        <IllustrativeBadge text="Illustrative gap analysis" />
      </div>

      {/* Gap score explanation */}
      <div className="card p-4 bg-blue-50/50 border-blue-100">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-blue-700">
            <strong>Gap score formula:</strong> gap_score = (sample_demand × evidence_weight) − coverage_score, where evidence_weight is 1.5 (High), 1.0 (Moderate), 0.5 (Low) and coverage_score is Full=10, Partial=5, Minimal=2, None=0.
            This is a <strong>prioritization aid</strong>, not a definitive measure of job readiness. Small samples may not reflect true market conditions.
            Statuses: Potential gap (score ≥ 8), Needs review (≥ 4), Covered, Insufficient evidence.
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search role, skill, district..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-9"
            />
          </div>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="select-field" aria-label="Filter by status">
            <option value="">All statuses</option>
            <option value="Potential gap">Potential gap</option>
            <option value="Needs review">Needs review</option>
            <option value="Covered">Covered</option>
            <option value="Insufficient evidence">Insufficient evidence</option>
          </select>
          <select value={filterRole} onChange={e => setFilterRole(e.target.value)} className="select-field" aria-label="Filter by role">
            <option value="">All roles</option>
            {uniqueRoles.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <button onClick={resetFilters} className="btn-secondary btn-sm">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Skill gaps table */}
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Skill Gap Analysis</h2>
          <span className="text-xs text-slate-500">{filteredGaps.length} of {gaps.length} records</span>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Role</th>
                <th>Skill</th>
                <th>Sample Demand</th>
                <th>Coverage</th>
                <th>NSQF Mapping</th>
                <th>Gap Score</th>
                <th>Status</th>
                <th>Related Course</th>
                <th>Evidence</th>
              </tr>
            </thead>
            <tbody>
              {filteredGaps.map(g => (
                <tr key={g.id}>
                  <td className="font-medium text-slate-700">{g.role_name}</td>
                  <td>{g.skill_name}</td>
                  <td className="font-mono">{g.sample_demand}</td>
                  <td>{g.coverage_level}</td>
                  <td className="text-xs">{g.qualification_name} {g.nsqf_level ? `(NSQF ${g.nsqf_level})` : ''}</td>
                  <td className="font-mono font-semibold">{g.gap_score}</td>
                  <td><StatusBadge status={g.status} /></td>
                  <td className="text-xs text-slate-500">{g.related_courses.join(', ') || 'None'}</td>
                  <td className="text-xs">
                    <span className="text-slate-500">{g.source_type} • {g.evidence_quality} • {g.observation_date}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-slate-100">
          <p className="text-xs text-slate-400 flex items-center gap-1">
            <Info className="w-3 h-3" /> Cautiously flags potential gaps. Small samples may not represent actual oversupply or obsolescence. Human review required.
          </p>
        </div>
      </div>

      {/* Recommendations */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-slate-800">Recommendations</h2>
          <p className="text-xs text-slate-500 mt-1">All changes require human review — no automatic course modifications</p>
        </div>
        <div className="divide-y divide-slate-100">
          {recommendations.map(rec => (
            <div key={rec.id} className="p-5">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusBadge status={rec.status} />
                    <span className="text-sm font-medium text-slate-700">{rec.suggested_change}</span>
                  </div>
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs text-slate-500">
                    <span><strong>Role:</strong> {rec.role_name}</span>
                    <span><strong>Skill:</strong> {rec.skill_name}</span>
                    <span><strong>Course:</strong> {rec.course_name}</span>
                    <span><strong>District:</strong> {rec.district_name}</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-500">
                    <span><strong>Evidence:</strong> {rec.evidence}</span>
                    <span className="ml-3"><strong>Source:</strong> {rec.source_type} ({rec.source_date})</span>
                    <span className="ml-3"><strong>Confidence:</strong> {rec.confidence}</span>
                  </div>
                  {rec.comments && rec.comments.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {rec.comments.map((c, i) => (
                        <div key={i} className="text-xs bg-slate-50 px-3 py-1.5 rounded-lg">
                          <span className="text-slate-600">{c.text}</span>
                          <span className="text-slate-400 ml-2">{new Date(c.timestamp).toLocaleDateString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {rec.status === 'Draft' && (
                    <button onClick={() => setConfirmAction({ id: rec.id, action: 'Submit for validation', status: 'Awaiting employer validation' })} className="btn-primary btn-sm">
                      <Send className="w-3.5 h-3.5" /> Submit
                    </button>
                  )}
                  {rec.status === 'Awaiting employer validation' && (
                    <button onClick={() => setConfirmAction({ id: rec.id, action: 'Mark as validated', status: 'Validated' })} className="btn-primary btn-sm">
                      <Check className="w-3.5 h-3.5" /> Validate
                    </button>
                  )}
                  {rec.status === 'Validated' && (
                    <button onClick={() => setConfirmAction({ id: rec.id, action: 'Approve recommendation', status: 'Approved' })} className="btn-primary btn-sm">
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                  )}
                  {rec.status !== 'Approved' && rec.status !== 'Rejected' && (
                    <>
                      <button onClick={() => { setEditingRec(rec); setEditText(rec.suggested_change); }} className="btn-secondary btn-sm">
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button onClick={() => setConfirmAction({ id: rec.id, action: 'Reject recommendation', status: 'Rejected' })} className="btn-danger btn-sm">
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                      <button onClick={() => setConfirmAction({ id: rec.id, action: 'Request more evidence', status: 'Needs more evidence' })} className="btn-secondary btn-sm">
                        <HelpCircle className="w-3.5 h-3.5" /> Question
                      </button>
                      <button onClick={() => setCommentingId(commentingId === rec.id ? null : rec.id)} className="btn-secondary btn-sm">
                        <MessageSquare className="w-3.5 h-3.5" /> Comment
                      </button>
                    </>
                  )}
                </div>
              </div>
              {commentingId === rec.id && (
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={e => setCommentText(e.target.value)}
                    placeholder="Add a comment..."
                    className="input-field flex-1"
                    onKeyDown={e => e.key === 'Enter' && addComment(rec.id)}
                  />
                  <button onClick={() => addComment(rec.id)} className="btn-primary btn-sm">Add</button>
                </div>
              )}
            </div>
          ))}
          {recommendations.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-500">No recommendations yet</div>
          )}
        </div>
      </div>

      {/* Confirm dialog */}
      <ConfirmDialog
        open={!!confirmAction}
        title={confirmAction?.action || ''}
        message="This action will update the recommendation status. Human decisions must not silently modify courses."
        onConfirm={() => {
          if (confirmAction) updateRecStatus(confirmAction.id, confirmAction.status);
          setConfirmAction(null);
        }}
        onCancel={() => setConfirmAction(null)}
      />

      {/* Edit modal */}
      {editingRec && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setEditingRec(null)} />
          <div className="relative bg-white rounded-xl shadow-xl max-w-lg w-full p-6">
            <h3 className="font-semibold text-slate-800 mb-4">Edit Recommendation</h3>
            <label className="text-sm text-slate-600 block mb-1">Suggested change</label>
            <textarea
              value={editText}
              onChange={e => setEditText(e.target.value)}
              className="input-field min-h-[100px]"
              rows={3}
            />
            <div className="mt-4 flex justify-end gap-3">
              <button onClick={() => setEditingRec(null)} className="btn-secondary">Cancel</button>
              <button onClick={() => updateRecText(editingRec.id, 'suggested_change', editText)} className="btn-primary">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
