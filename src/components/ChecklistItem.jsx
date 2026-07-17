import { Check, X, Minus, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { STATUS } from '../data/inspectionItems';

const BTN = {
  [STATUS.PASS]: 'bg-green-500 hover:bg-green-600 text-white ring-green-400',
  [STATUS.FAIL]: 'bg-red-500 hover:bg-red-600 text-white ring-red-400',
  [STATUS.NA]: 'bg-gray-400 hover:bg-gray-500 text-white ring-gray-300',
};

export default function ChecklistItem({ item, result, onChange }) {
  const [showNote, setShowNote] = useState(!!result.note);
  const { status, note } = result;

  function setStatus(s) {
    onChange({ ...result, status: status === s ? STATUS.UNCHECKED : s });
  }

  const rowBg =
    status === STATUS.PASS
      ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800'
      : status === STATUS.FAIL
      ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800'
      : status === STATUS.NA
      ? 'bg-gray-50 dark:bg-gray-800/40 border-gray-200 dark:border-gray-700'
      : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700';

  return (
    <div className={`border rounded-xl p-3 transition-colors ${rowBg}`}>
      <div className="flex items-center gap-3">
        <div className="flex gap-1.5 shrink-0">
          <button
            onClick={() => setStatus(STATUS.PASS)}
            title="Pass"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ring-2 ${
              status === STATUS.PASS ? BTN[STATUS.PASS] + ' ring-2' : 'bg-gray-100 dark:bg-gray-800 text-gray-400 ring-transparent hover:ring-green-300 hover:text-green-600'
            }`}
          >
            <Check size={14} strokeWidth={3} />
          </button>
          <button
            onClick={() => setStatus(STATUS.FAIL)}
            title="Fail"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ring-2 ${
              status === STATUS.FAIL ? BTN[STATUS.FAIL] + ' ring-2' : 'bg-gray-100 dark:bg-gray-800 text-gray-400 ring-transparent hover:ring-red-300 hover:text-red-600'
            }`}
          >
            <X size={14} strokeWidth={3} />
          </button>
          <button
            onClick={() => setStatus(STATUS.NA)}
            title="N/A"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ring-2 ${
              status === STATUS.NA ? BTN[STATUS.NA] + ' ring-2' : 'bg-gray-100 dark:bg-gray-800 text-gray-400 ring-transparent hover:ring-gray-300 hover:text-gray-600'
            }`}
          >
            <Minus size={14} strokeWidth={3} />
          </button>
        </div>

        <span className={`flex-1 text-sm leading-snug ${
          status === STATUS.FAIL
            ? 'text-red-800 dark:text-red-200 font-medium'
            : status === STATUS.NA
            ? 'text-gray-400 dark:text-gray-500 line-through'
            : 'text-gray-800 dark:text-gray-200'
        }`}>
          {item.label}
        </span>

        <button
          onClick={() => setShowNote((v) => !v)}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 shrink-0"
          title="Add note"
        >
          {showNote ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {showNote && (
        <div className="mt-2 pl-10">
          <textarea
            rows={2}
            placeholder="Note or description of issue…"
            value={note}
            onChange={(e) => onChange({ ...result, note: e.target.value })}
            className="w-full text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-red-400 placeholder-gray-400"
          />
        </div>
      )}
    </div>
  );
}
