import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Home, Download, Pencil } from 'lucide-react';
import { useInspections } from '../hooks/useInspections';
import { INSPECTION_SECTIONS, STATUS } from '../data/inspectionItems';
import StatusBadge from '../components/StatusBadge';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export default function ResultPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getInspection } = useInspections();
  const [inspection, setInspection] = useState(null);

  useEffect(() => {
    const insp = getInspection(id);
    if (!insp) { navigate('/'); return; }
    setInspection(insp);
  }, [id]);

  if (!inspection) return null;

  const { results, overallStatus, date, mileage, notes } = inspection;

  const allItems = INSPECTION_SECTIONS.flatMap((s) =>
    s.items.map((i) => ({ ...i, section: s.label }))
  );

  const failed = allItems.filter((i) => results[i.id]?.status === STATUS.FAIL);
  const passed = allItems.filter((i) => results[i.id]?.status === STATUS.PASS);
  const na = allItems.filter((i) => results[i.id]?.status === STATUS.NA);
  const unchecked = allItems.filter((i) => results[i.id]?.status === STATUS.UNCHECKED);

  const isPassed = overallStatus === 'passed';

  function exportText() {
    const lines = [
      '2020 Ford F-250 Super Duty Rapid Red — Inspection Report',
      `Date: ${formatDate(date)} at ${formatTime(date)}`,
      mileage ? `Mileage: ${Number(mileage).toLocaleString()} mi` : '',
      `Overall: ${overallStatus.toUpperCase()}`,
      '',
      '--- FAILED ITEMS ---',
      ...failed.map((i) => `[FAIL] ${i.section}: ${i.label}\n       Note: ${results[i.id]?.note || '(none)'}`),
      '',
      '--- PASSED ITEMS ---',
      ...passed.map((i) => `[PASS] ${i.section}: ${i.label}`),
      '',
      '--- N/A ITEMS ---',
      ...na.map((i) => `[N/A]  ${i.section}: ${i.label}`),
      '',
      notes ? `Overall Notes:\n${notes}` : '',
    ].filter((l) => l !== undefined).join('\n');

    const blob = new Blob([lines], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `F250-Inspection-${date.slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      {/* Header card */}
      <div className={`rounded-2xl p-5 text-white shadow-lg ${
        isPassed ? 'bg-gradient-to-br from-green-600 to-green-800' : 'bg-gradient-to-br from-red-700 to-red-900'
      }`}>
        <div className="flex items-center gap-3 mb-2">
          {isPassed
            ? <CheckCircle2 size={32} className="text-green-200" />
            : <AlertTriangle size={32} className="text-red-200" />}
          <div>
            <h1 className="text-xl font-bold">
              {isPassed ? 'Inspection Passed!' : overallStatus === 'incomplete' ? 'Inspection Incomplete' : 'Issues Found'}
            </h1>
            <p className="text-sm opacity-80">{formatDate(date)}</p>
          </div>
        </div>
        {mileage && (
          <p className="text-sm opacity-70">{Number(mileage).toLocaleString()} miles</p>
        )}
        <div className="flex gap-4 mt-3 pt-3 border-t border-white/20 text-sm">
          <span><span className="font-bold text-lg">{passed.length}</span> Passed</span>
          <span><span className="font-bold text-lg text-red-300">{failed.length}</span> Failed</span>
          <span><span className="font-bold text-lg opacity-60">{na.length}</span> N/A</span>
          {unchecked.length > 0 && (
            <span><span className="font-bold text-lg text-yellow-300">{unchecked.length}</span> Skipped</span>
          )}
        </div>
      </div>

      {/* Failed items */}
      {failed.length > 0 && (
        <section>
          <h3 className="text-sm font-bold text-red-600 dark:text-red-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <AlertTriangle size={14} /> Failed Items
          </h3>
          <div className="space-y-2">
            {failed.map((item) => (
              <div
                key={item.id}
                className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-red-400 font-semibold uppercase">{item.section}</p>
                    <p className="text-sm text-red-800 dark:text-red-200 font-medium">{item.label.split(' – ')[0]}</p>
                    {item.label.includes(' – ') && (
                      <p className="text-xs text-red-500 dark:text-red-400">{item.label.split(' – ')[1]}</p>
                    )}
                    {results[item.id]?.note && (
                      <p className="text-xs text-red-600 dark:text-red-300 mt-1 italic">"{results[item.id].note}"</p>
                    )}
                  </div>
                  <StatusBadge status={STATUS.FAIL} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Passed items */}
      {passed.length > 0 && (
        <section>
          <h3 className="text-sm font-bold text-green-600 dark:text-green-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <CheckCircle2 size={14} /> Passed Items
          </h3>
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl divide-y divide-gray-100 dark:divide-gray-700">
            {passed.map((item) => (
              <div key={item.id} className="flex items-center justify-between px-3 py-2">
                <div>
                  <p className="text-xs text-gray-400">{item.section}</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{item.label.split(' – ')[0]}</p>
                </div>
                <StatusBadge status={STATUS.PASS} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Notes */}
      {notes && (
        <section>
          <h3 className="text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">Notes</h3>
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
            {notes}
          </div>
        </section>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-2">
        <button
          onClick={() => navigate(`/inspect/${id}`)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          <Pencil size={15} /> Edit
        </button>
        <button
          onClick={exportText}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          <Download size={15} /> Export
        </button>
        <button
          onClick={() => navigate('/')}
          className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition-colors"
        >
          <Home size={15} /> Home
        </button>
      </div>
    </div>
  );
}
