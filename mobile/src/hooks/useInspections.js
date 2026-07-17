import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { INSPECTION_SECTIONS, STATUS } from '../data/inspectionItems';

const STORAGE_KEY = 'f250_inspections_v1';

function buildEmptyResults() {
  const results = {};
  INSPECTION_SECTIONS.forEach((section) => {
    section.items.forEach((item) => {
      results[item.id] = { status: STATUS.UNCHECKED, note: '' };
    });
  });
  return results;
}

export function useInspections() {
  const [inspections, setInspections] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((data) => {
        if (data) setInspections(JSON.parse(data));
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(inspections)).catch(() => {});
    }
  }, [inspections, loaded]);

  const createInspection = useCallback((mileage = '') => ({
    id: Date.now().toString(),
    date: new Date().toISOString(),
    mileage,
    results: buildEmptyResults(),
    notes: '',
    overallStatus: 'in-progress',
  }), []);

  const saveInspection = useCallback((inspection) => {
    const failCount = Object.values(inspection.results).filter(
      (r) => r.status === STATUS.FAIL
    ).length;
    const unchecked = Object.values(inspection.results).filter(
      (r) => r.status === STATUS.UNCHECKED
    ).length;
    const overallStatus =
      unchecked > 0 ? 'incomplete' : failCount > 0 ? 'issues' : 'passed';

    const completed = { ...inspection, overallStatus, completedAt: new Date().toISOString() };
    setInspections((prev) => {
      const idx = prev.findIndex((i) => i.id === completed.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = completed;
        return next;
      }
      return [completed, ...prev];
    });
    return completed;
  }, []);

  const deleteInspection = useCallback((id) => {
    setInspections((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const getInspection = useCallback(
    (id) => inspections.find((i) => i.id === id),
    [inspections]
  );

  return { inspections, loaded, createInspection, saveInspection, deleteInspection, getInspection };
}
