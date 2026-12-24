import { useState, useEffect } from 'react';
import { ChevronRight, BookOpen, Wrench, Sun, Brain, Info, MapPin, GraduationCap, ArrowRight } from 'lucide-react';
import IllustrativeBadge from '../components/IllustrativeBadge';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';

interface Pathway {
  id: number;
  role_id: number;
  skills: string[];
  suggested_courses: string[];
  next_steps: string[];
  local_evidence: string;
  role_name: string;
  role_sector: string;
  role_description: string;
  placement_summary: string;
}

const ROLE_ICONS: Record<string, any> = {
  'EV Technician': Wrench,
  'Solar PV Installer': Sun,
  'AI Data Annotator': Brain,
};

const ROLE_COLORS: Record<string, string> = {
  'EV Technician': 'from-teal-500 to-emerald-600',
  'Solar PV Installer': 'from-amber-500 to-orange-600',
  'AI Data Annotator': 'from-violet-500 to-indigo-600',
};

export default function CareerPathways() {
  const [pathways, setPathways] = useState<Pathway[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPathway, setSelectedPathway] = useState<Pathway | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/career-pathways');
      if (!res.ok) throw new Error('Failed to load pathways');
      const data = await res.json();
      setPathways(data);
      if (data.length > 0) setSelectedPathway(data[0]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;

  return (
    <div className="space-y-6 pb-24 lg:pb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Career Pathways</h1>
          <p className="text-sm text-slate-500 mt-1">Explore skill journeys for emerging roles in Vadodara, Gujarat</p>
        </div>
        <IllustrativeBadge text="Informational — no job guarantee" />
      </div>

      <div className="card p-4 bg-blue-50/50 border-blue-100">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-blue-700">
            <strong>Important:</strong> This is informational guidance based on illustrative local evidence.
            It does not guarantee employment or specific outcomes. No personal data is collected.
            Individual career decisions should consider personal circumstances and current market conditions.
          </div>
        </div>
      </div>

      {/* Role selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {pathways.map(pathway => {
          const Icon = ROLE_ICONS[pathway.role_name] || GraduationCap;
          const colors = ROLE_COLORS[pathway.role_name] || 'from-slate-500 to-slate-600';
          const isSelected = selectedPathway?.id === pathway.id;

          return (
            <button
              key={pathway.id}
              onClick={() => setSelectedPathway(pathway)}
              className={`card p-5 text-left transition-all ${
                isSelected ? 'ring-2 ring-teal-500 shadow-md' : 'hover:shadow-md'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors} flex items-center justify-center mb-3`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-slate-800">{pathway.role_name}</h3>
              <p className="text-xs text-slate-500 mt-1">{pathway.role_sector}</p>
              <div className="mt-3 flex items-center gap-1 text-xs text-teal-600 font-medium">
                Explore pathway <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected pathway detail */}
      {selectedPathway && (
        <div className="card overflow-hidden">
          <div className={`bg-gradient-to-r ${ROLE_COLORS[selectedPathway.role_name] || 'from-slate-500 to-slate-600'} p-6 text-white`}>
            <h2 className="text-xl font-bold">{selectedPathway.role_name} Pathway</h2>
            <p className="text-sm opacity-90 mt-1">{selectedPathway.role_description}</p>
            <div className="mt-3 flex items-center gap-2 text-xs opacity-80">
              <MapPin className="w-3.5 h-3.5" />
              Vadodara, Gujarat focus
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Skills needed */}
            <div>
              <h3 className="font-semibold text-slate-800 flex items-center gap-2 mb-3">
                <Wrench className="w-4 h-4 text-teal-600" /> Skills to Develop
              </h3>
              <div className="flex flex-wrap gap-2">
                {selectedPathway.skills.map((skill, i) => (
                  <span key={i} className="px-3 py-1.5 bg-teal-50 text-teal-700 text-sm rounded-lg border border-teal-100">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Suggested courses */}
            <div>
              <h3 className="font-semibold text-slate-800 flex items-center gap-2 mb-3">
                <BookOpen className="w-4 h-4 text-teal-600" /> Suggested Courses
              </h3>
              <div className="space-y-2">
                {selectedPathway.suggested_courses.map((course, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-xs font-bold">
                      {i + 1}
                    </div>
                    <span className="text-sm text-slate-700">{course}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Next steps */}
            <div>
              <h3 className="font-semibold text-slate-800 flex items-center gap-2 mb-3">
                <ArrowRight className="w-4 h-4 text-teal-600" /> Recommended Next Steps
              </h3>
              <div className="space-y-2">
                {selectedPathway.next_steps.map((step, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 border border-slate-100 rounded-lg">
                    <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <span className="text-sm text-slate-600">{step}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Local evidence */}
            <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-lg">
              <h3 className="font-semibold text-amber-800 text-sm flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4" /> Illustrative Local Evidence
              </h3>
              <p className="text-sm text-amber-700">{selectedPathway.local_evidence}</p>
              <p className="text-xs text-amber-600 mt-2">{selectedPathway.placement_summary}</p>
            </div>

            {/* Disclaimer */}
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500">
                This pathway is based on illustrative sample data for demonstration purposes. Actual career outcomes depend on
                many factors including individual effort, market conditions, and institutional quality. This is not a job guarantee
                or personal career advice. No personal data is collected.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
