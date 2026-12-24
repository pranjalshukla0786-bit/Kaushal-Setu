import { useState, useEffect } from 'react';
import { Check, HelpCircle, MessageSquare, Building2, Info, Send } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import IllustrativeBadge from '../components/IllustrativeBadge';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';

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

interface EmployerFeedback {
  id: number;
  recommendation_id: number;
  employer_type: string;
  action: string;
  comment: string;
  created_at: string;
  recommendation: any;
}

export default function EmployerValidation() {
  const [recommendations, setRecs] = useState<Recommendation[]>([]);
  const [feedback, setFeedback] = useState<EmployerFeedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRec, setSelectedRec] = useState<Recommendation | null>(null);
  const [feedbackAction, setFeedbackAction] = useState('');
  const [feedbackComment, setFeedbackComment] = useState('');
  const [employerType, setEmployerType] = useState('Manufacturing sector employer');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [recRes, fbRes] = await Promise.all([
        fetch('/api/recommendations'),
        fetch('/api/employer-feedback'),
      ]);
      if (!recRes.ok || !fbRes.ok) throw new Error('Failed to load data');
      setRecs(await recRes.json());
      setFeedback(await fbRes.json());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const pendingRecs = recommendations.filter(
    r => r.status === 'Awaiting employer validation' || r.status === 'Needs more evidence'
  );

  const submitFeedback = async () => {
    if (!selectedRec || !feedbackAction) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/employer-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recommendation_id: selectedRec.id,
          employer_type: employerType,
          action: feedbackAction,
          comment: feedbackComment,
        }),
      });
      if (res.ok) {
        setSelectedRec(null);
        setFeedbackAction('');
        setFeedbackComment('');
        fetchData();
      }
    } catch (err) {
      console.error('Feedback submission failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Employer Validation</h1>
          <p className="text-sm text-slate-500 mt-1">Simulated employer review workflow — no real endorsements</p>
        </div>
        <IllustrativeBadge text="Simulated employer feedback" />
      </div>

      <div className="card p-4 bg-blue-50/50 border-blue-100">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-blue-700">
            <strong>About this workflow:</strong> This simulates how employers would review curriculum recommendations.
            No real company names or endorsements are used. Employer types are generic categories.
            Feedback persists in the demo database for session demonstration.
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending validation */}
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-slate-800">Awaiting Employer Input</h2>
            <p className="text-xs text-slate-500 mt-1">{pendingRecs.length} recommendations pending</p>
          </div>
          <div className="divide-y divide-slate-100">
            {pendingRecs.map(rec => {
              const recFeedback = feedback.filter(f => f.recommendation_id === rec.id);
              return (
                <div key={rec.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <StatusBadge status={rec.status} />
                      </div>
                      <p className="text-sm font-medium text-slate-700">{rec.suggested_change}</p>
                      <div className="mt-1 text-xs text-slate-500 space-y-0.5">
                        <p><strong>Role:</strong> {rec.role_name} • <strong>Skill:</strong> {rec.skill_name}</p>
                        <p><strong>Course:</strong> {rec.course_name} • <strong>District:</strong> {rec.district_name}</p>
                        <p><strong>Evidence:</strong> {rec.evidence}</p>
                        <p><strong>Source:</strong> {rec.source_type} ({rec.source_date}) • <strong>Confidence:</strong> {rec.confidence}</p>
                      </div>
                      {recFeedback.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {recFeedback.map(fb => (
                            <div key={fb.id} className="text-xs bg-slate-50 px-3 py-2 rounded-lg">
                              <span className="font-medium">{fb.employer_type}:</span> {fb.action} — {fb.comment}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => setSelectedRec(rec)}
                      className="btn-primary btn-sm flex-shrink-0"
                    >
                      Review
                    </button>
                  </div>
                </div>
              );
            })}
            {pendingRecs.length === 0 && (
              <div className="p-8 text-center text-sm text-slate-500">
                <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                No recommendations awaiting employer validation
              </div>
            )}
          </div>
        </div>

        {/* Feedback history */}
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-slate-800">Feedback History</h2>
            <p className="text-xs text-slate-500 mt-1">{feedback.length} responses recorded</p>
          </div>
          <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
            {feedback.map(fb => (
              <div key={fb.id} className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    fb.action === 'Confirm' ? 'bg-emerald-50 text-emerald-700' :
                    fb.action === 'Question' ? 'bg-amber-50 text-amber-700' :
                    'bg-slate-100 text-slate-600'
                  }`}>{fb.action}</span>
                  <span className="text-xs text-slate-400">{new Date(fb.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-slate-700">
                  {fb.recommendation?.role_name} / {fb.recommendation?.skill_name}
                </p>
                <p className="text-xs text-slate-500 mt-1">{fb.comment}</p>
                <p className="text-xs text-slate-400 mt-1">— {fb.employer_type}</p>
              </div>
            ))}
            {feedback.length === 0 && (
              <div className="p-8 text-center text-sm text-slate-500">
                No employer feedback recorded yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {selectedRec && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setSelectedRec(null)} />
          <div className="relative bg-white rounded-xl shadow-xl max-w-lg w-full p-6">
            <h3 className="font-semibold text-slate-800 mb-1">Employer Review</h3>
            <p className="text-sm text-slate-500 mb-4">Reviewing: {selectedRec.suggested_change}</p>

            <div className="space-y-4">
              <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-600 space-y-1">
                <p><strong>Role:</strong> {selectedRec.role_name}</p>
                <p><strong>Skill:</strong> {selectedRec.skill_name}</p>
                <p><strong>Course:</strong> {selectedRec.course_name}</p>
                <p><strong>Evidence:</strong> {selectedRec.evidence}</p>
                <p><strong>Source:</strong> {selectedRec.source_type} ({selectedRec.source_date})</p>
                <p><strong>Confidence:</strong> {selectedRec.confidence}</p>
              </div>

              <div>
                <label className="text-sm text-slate-600 block mb-1">Employer Type (simulated)</label>
                <select
                  value={employerType}
                  onChange={e => setEmployerType(e.target.value)}
                  className="select-field w-full"
                >
                  <option>Manufacturing sector employer</option>
                  <option>Automotive industry employer</option>
                  <option>Renewable energy employer</option>
                  <option>IT/ITES employer</option>
                  <option>MSME employer</option>
                  <option>District skill committee representative</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-slate-600 block mb-2">Action</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFeedbackAction('Confirm')}
                    className={`btn-sm ${feedbackAction === 'Confirm' ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    <Check className="w-3.5 h-3.5" /> Confirm requirements
                  </button>
                  <button
                    onClick={() => setFeedbackAction('Question')}
                    className={`btn-sm ${feedbackAction === 'Question' ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    <HelpCircle className="w-3.5 h-3.5" /> Question / Need more info
                  </button>
                  <button
                    onClick={() => setFeedbackAction('Comment')}
                    className={`btn-sm ${feedbackAction === 'Comment' ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Add comment only
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-600 block mb-1">Comment</label>
                <textarea
                  value={feedbackComment}
                  onChange={e => setFeedbackComment(e.target.value)}
                  className="input-field min-h-[80px]"
                  rows={3}
                  placeholder="Provide feedback on this recommendation..."
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setSelectedRec(null)} className="btn-secondary">Cancel</button>
              <button
                onClick={submitFeedback}
                disabled={!feedbackAction || submitting}
                className="btn-primary"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
