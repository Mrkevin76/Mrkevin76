import { STATUS } from '../data/inspectionItems';

export default function SectionProgress({ section, results }) {
  const items = section.items;
  const pass = items.filter((i) => results[i.id]?.status === STATUS.PASS).length;
  const fail = items.filter((i) => results[i.id]?.status === STATUS.FAIL).length;
  const na = items.filter((i) => results[i.id]?.status === STATUS.NA).length;
  const total = items.length;
  const done = pass + fail + na;
  const pct = Math.round((done / total) * 100);

  return (
    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
      {fail > 0 && (
        <span className="text-red-500 font-semibold">{fail} issue{fail > 1 ? 's' : ''}</span>
      )}
      <span>{done}/{total}</span>
      <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden min-w-[60px]">
        <div
          className={`h-full rounded-full transition-all ${fail > 0 ? 'bg-red-500' : 'bg-green-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span>{pct}%</span>
    </div>
  );
}
