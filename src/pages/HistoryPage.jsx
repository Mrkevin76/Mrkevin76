import { useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, Clock, Trash2, ChevronRight, History } from 'lucide-react';
import { useInspections } from '../hooks/useInspections';
import { STATUS } from '../data/inspectionItems';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}
function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

const STATUS_ICON = {
  passed: { icon: CheckCircle2, cls: 'text-green-500' },
  issues: { icon: AlertTriangle, cls: 'text-red-500' },
  incomplete: { icon: Clock, cls: 'text-yellow-500' },
  'in-progress': { icon: Clock, cls: 'text-blue-500' },
};

export default function HistoryPage() {
  const navigate = useNavigate();
  const { inspections, deleteInspection } = useInspections();

  function handleDelete(e, id) {
    e.stopPropagation();
    if (window.confirm('Delete this inspection?')) deleteInspection(id);
  }

  if (inspections.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-gray-400 dark:text-gray-600">
        <History size={48} className="mx-auto mb-3 opacity-40" />
        <p className="text-sm">No inspections recorded yet.</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 text-red-600 dark:text-red-400 text-sm font-medium hover:underline"
        >
          Start your first inspection
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
        Inspection History
        <span className="ml-2 text-sm font-normal text-gray-400">({inspections.length})</span>
      </h1>

      <div className="space-y-2">
        {inspections.map((insp) => {
          const failCount = Object.values(insp.results).filter(
            (r) => r.status === STATUS.FAIL
          ).length;
          const passCount = Object.values(insp.results).filter(
            (r) => r.status === STATUS.PASS
          ).length;
          const { icon: Icon, cls } = STATUS_ICON[insp.overallStatus] || STATUS_ICON.incomplete;

          return (
            <button
              key={insp.id}
              onClick={() => navigate(`/result/${insp.id}`)}
              className="w-full flex items-center gap-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors group"
            >
              <Icon size={22} className={`${cls} shrink-0`} />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm">
                  {formatDate(insp.date)}
                  <span className="ml-2 text-gray-400 font-normal text-xs">{formatTime(insp.date)}</span>
                </p>
                {insp.mileage && (
                  <p className="text-xs text-gray-400">{Number(insp.mileage).toLocaleString()} mi</p>
                )}
                <div className="flex gap-3 mt-1 text-xs">
                  {passCount > 0 && <span className="text-green-600 dark:text-green-400">{passCount} passed</span>}
                  {failCount > 0 && <span className="text-red-500 font-semibold">{failCount} failed</span>}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => handleDelete(e, insp.id)}
                  className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors opacity-0 group-hover:opacity-100"
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
                <ChevronRight size={16} className="text-gray-400" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
