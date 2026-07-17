import { Check, X, Minus } from 'lucide-react';
import { STATUS } from '../data/inspectionItems';

const cfg = {
  [STATUS.PASS]: { icon: Check, cls: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300', label: 'Pass' },
  [STATUS.FAIL]: { icon: X, cls: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300', label: 'Fail' },
  [STATUS.NA]: { icon: Minus, cls: 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400', label: 'N/A' },
  [STATUS.UNCHECKED]: { icon: Minus, cls: 'bg-gray-50 dark:bg-gray-800 text-gray-300 dark:text-gray-600', label: '—' },
};

export default function StatusBadge({ status, size = 'sm' }) {
  const { icon: Icon, cls, label } = cfg[status] || cfg[STATUS.UNCHECKED];
  const sz = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-semibold ${cls} ${sz}`}>
      <Icon size={size === 'sm' ? 11 : 14} />
      {label}
    </span>
  );
}
