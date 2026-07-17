import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { PlusCircle, AlertTriangle, CheckCircle2, Clock, ChevronRight } from 'lucide-react';
import VehicleCard from '../components/VehicleCard';
import { useInspections } from '../hooks/useInspections';
import { STATUS, INSPECTION_SECTIONS } from '../data/inspectionItems';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

function OverallBadge({ status }) {
  const map = {
    passed: { icon: CheckCircle2, cls: 'text-green-600 dark:text-green-400', label: 'Passed' },
    issues: { icon: AlertTriangle, cls: 'text-red-600 dark:text-red-400', label: 'Issues Found' },
    incomplete: { icon: Clock, cls: 'text-yellow-600 dark:text-yellow-400', label: 'Incomplete' },
    'in-progress': { icon: Clock, cls: 'text-blue-600 dark:text-blue-400', label: 'In Progress' },
  };
  const { icon: Icon, cls, label } = map[status] || map.incomplete;
  return (
    <span className={`flex items-center gap-1 text-xs font-semibold ${cls}`}>
      <Icon size={14} /> {label}
    </span>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { inspections, createInspection, saveInspection } = useInspections();
  const [mileage, setMileage] = useState('');

  function startInspection() {
    const insp = createInspection(mileage);
    saveInspection(insp);
    navigate(`/inspect/${insp.id}`);
  }

  const recent = inspections.slice(0, 3);
  const lastPassed = inspections.find((i) => i.overallStatus === 'passed');
  const openIssues = inspections
    .flatMap((insp) =>
      Object.entries(insp.results)
        .filter(([, r]) => r.status === STATUS.FAIL)
        .map(([id, r]) => ({ id, note: r.note, date: insp.date, inspId: insp.id }))
    )
    .slice(0, 5);

  function findItemLabel(id) {
    for (const sec of INSPECTION_SECTIONS) {
      const item = sec.items.find((i) => i.id === id);
      if (item) return item.label.split(' – ')[0];
    }
    return id;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <VehicleCard mileage={mileage} onMileageChange={setMileage} />

      <button
        onClick={startInspection}
        className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-base py-4 rounded-2xl shadow-md transition-colors"
      >
        <PlusCircle size={20} />
        Start New Inspection
      </button>

      {openIssues.length > 0 && (
        <section>
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
            Recent Issues
          </h3>
          <div className="space-y-2">
            {openIssues.map(({ id, note, date, inspId }) => (
              <button
                key={`${inspId}-${id}`}
                onClick={() => navigate(`/inspect/${inspId}`)}
                className="w-full flex items-start gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 text-left hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
              >
                <AlertTriangle size={16} className="text-red-500 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-red-800 dark:text-red-200 truncate">
                    {findItemLabel(id)}
                  </p>
                  {note && <p className="text-xs text-red-600 dark:text-red-400 truncate">{note}</p>}
                  <p className="text-xs text-red-400 mt-0.5">{formatDate(date)}</p>
                </div>
                <ChevronRight size={16} className="text-red-400 shrink-0 mt-0.5" />
              </button>
            ))}
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
              Recent Inspections
            </h3>
            <button
              onClick={() => navigate('/history')}
              className="text-xs text-red-600 dark:text-red-400 font-medium hover:underline"
            >
              View all
            </button>
          </div>
          <div className="space-y-2">
            {recent.map((insp) => (
              <button
                key={insp.id}
                onClick={() => navigate(`/inspect/${insp.id}`)}
                className="w-full flex items-center gap-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                    {formatDate(insp.date)}
                  </p>
                  {insp.mileage && (
                    <p className="text-xs text-gray-500 dark:text-gray-400">{Number(insp.mileage).toLocaleString()} mi</p>
                  )}
                </div>
                <OverallBadge status={insp.overallStatus} />
                <ChevronRight size={16} className="text-gray-400 shrink-0" />
              </button>
            ))}
          </div>
        </section>
      )}

      {inspections.length === 0 && (
        <div className="text-center py-12 text-gray-400 dark:text-gray-600">
          <CheckCircle2 size={48} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm">No inspections yet. Start one above!</p>
        </div>
      )}
    </div>
  );
}
