import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ChevronLeft, ChevronRight, Save, Truck, Circle, Lightbulb,
  Droplets, AlertCircle, Shield, Search,
} from 'lucide-react';
import { INSPECTION_SECTIONS, STATUS } from '../data/inspectionItems';
import ChecklistItem from '../components/ChecklistItem';
import SectionProgress from '../components/SectionProgress';
import { useInspections } from '../hooks/useInspections';

const ICON_MAP = { Truck, Circle, Lightbulb, Droplets, AlertCircle, Shield, Search };

const COLOR_MAP = {
  blue: 'text-blue-600 bg-blue-100 dark:bg-blue-900/40',
  gray: 'text-gray-600 bg-gray-100 dark:bg-gray-800',
  yellow: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/40',
  green: 'text-green-600 bg-green-100 dark:bg-green-900/40',
  red: 'text-red-600 bg-red-100 dark:bg-red-900/40',
  purple: 'text-purple-600 bg-purple-100 dark:bg-purple-900/40',
  orange: 'text-orange-600 bg-orange-100 dark:bg-orange-900/40',
};

export default function InspectionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getInspection, saveInspection } = useInspections();
  const [inspection, setInspection] = useState(null);
  const [activeSection, setActiveSection] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const insp = getInspection(id);
    if (!insp) { navigate('/'); return; }
    setInspection(insp);
  }, [id]);

  if (!inspection) return null;

  function updateResult(itemId, result) {
    setInspection((prev) => ({
      ...prev,
      results: { ...prev.results, [itemId]: result },
    }));
  }

  function updateNotes(notes) {
    setInspection((prev) => ({ ...prev, notes }));
  }

  async function handleSave(finish = false) {
    setSaving(true);
    const saved = saveInspection(inspection);
    setSaving(false);
    if (finish) navigate(`/result/${saved.id}`);
  }

  const section = INSPECTION_SECTIONS[activeSection];
  const Icon = ICON_MAP[section.icon] || Truck;
  const iconCls = COLOR_MAP[section.color] || COLOR_MAP.gray;

  const totalItems = INSPECTION_SECTIONS.flatMap((s) => s.items).length;
  const doneItems = Object.values(inspection.results).filter(
    (r) => r.status !== STATUS.UNCHECKED
  ).length;
  const globalPct = Math.round((doneItems / totalItems) * 100);

  const isFirst = activeSection === 0;
  const isLast = activeSection === INSPECTION_SECTIONS.length - 1;

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-[calc(100svh-56px)]">
      {/* Top bar */}
      <div className="px-4 pt-4 pb-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={() => navigate('/')}
            className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 flex items-center gap-1 text-sm"
          >
            <ChevronLeft size={16} /> Home
          </button>
          <span className="text-xs text-gray-400">{doneItems}/{totalItems} items checked</span>
        </div>
        <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-red-500 rounded-full transition-all"
            style={{ width: `${globalPct}%` }}
          />
        </div>
      </div>

      {/* Section tabs */}
      <div className="overflow-x-auto px-4 py-3 flex gap-2 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 scrollbar-hide">
        {INSPECTION_SECTIONS.map((sec, idx) => {
          const SecIcon = ICON_MAP[sec.icon] || Truck;
          const hasFail = sec.items.some(
            (i) => inspection.results[i.id]?.status === STATUS.FAIL
          );
          const allDone = sec.items.every(
            (i) => inspection.results[i.id]?.status !== STATUS.UNCHECKED
          );
          return (
            <button
              key={sec.id}
              onClick={() => setActiveSection(idx)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors shrink-0 ${
                idx === activeSection
                  ? 'bg-red-600 text-white shadow'
                  : hasFail
                  ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800'
                  : allDone
                  ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              <SecIcon size={12} />
              {sec.label}
            </button>
          );
        })}
      </div>

      {/* Section content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        <div className="flex items-center gap-3 mb-1">
          <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${iconCls}`}>
            <Icon size={18} />
          </span>
          <div className="flex-1">
            <h2 className="text-base font-bold text-gray-900 dark:text-white leading-tight">
              {section.label}
            </h2>
            <SectionProgress section={section} results={inspection.results} />
          </div>
        </div>

        {section.items.map((item) => (
          <ChecklistItem
            key={item.id}
            item={item}
            result={inspection.results[item.id] || { status: STATUS.UNCHECKED, note: '' }}
            onChange={(r) => updateResult(item.id, r)}
          />
        ))}

        {isLast && (
          <div className="pt-2">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Overall Notes
            </label>
            <textarea
              rows={4}
              placeholder="Any general observations, follow-up actions, or notes about this inspection…"
              value={inspection.notes}
              onChange={(e) => updateNotes(e.target.value)}
              className="w-full text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 px-3 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-red-400 placeholder-gray-400"
            />
          </div>
        )}
      </div>

      {/* Bottom nav */}
      <div className="px-4 py-3 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 flex gap-2">
        <button
          onClick={() => setActiveSection((s) => s - 1)}
          disabled={isFirst}
          className="flex items-center gap-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          <ChevronLeft size={16} /> Prev
        </button>

        <button
          onClick={() => handleSave(false)}
          className="flex items-center gap-1 px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          <Save size={15} />
          {saving ? 'Saving…' : 'Save'}
        </button>

        {!isLast ? (
          <button
            onClick={() => setActiveSection((s) => s + 1)}
            className="flex-1 flex items-center justify-center gap-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition-colors"
          >
            Next <ChevronRight size={16} />
          </button>
        ) : (
          <button
            onClick={() => handleSave(true)}
            className="flex-1 flex items-center justify-center gap-1 px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-bold transition-colors"
          >
            Finish Inspection <ChevronRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
