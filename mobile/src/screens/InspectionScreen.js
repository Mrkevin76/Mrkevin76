import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, useColorScheme, Animated, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, RADIUS, SHADOW } from '../theme';
import { INSPECTION_SECTIONS, STATUS } from '../data/inspectionItems';
import { useInspections } from '../hooks/useInspections';

function ProgressBar({ value, color = COLORS.primary }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: value, duration: 350, useNativeDriver: false }).start();
  }, [value]);
  return (
    <View style={{ height: 4, backgroundColor: COLORS.gray200, borderRadius: 2, overflow: 'hidden' }}>
      <Animated.View style={{ height: 4, borderRadius: 2, backgroundColor: color, width: anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
    </View>
  );
}

function ChecklistItem({ item, result, onChange, dark }) {
  const [noteOpen, setNoteOpen] = useState(!!result.note);
  const { status, note } = result;
  const text = dark ? COLORS.gray100 : COLORS.gray900;
  const subtext = dark ? COLORS.gray400 : COLORS.gray500;
  const border = dark ? COLORS.dark700 : COLORS.gray200;
  const card = dark ? COLORS.dark800 : COLORS.white;

  const rowBg =
    status === STATUS.PASS ? (dark ? 'rgba(22,163,74,0.12)' : '#f0fdf4') :
    status === STATUS.FAIL ? (dark ? 'rgba(220,38,38,0.12)' : '#fef2f2') :
    status === STATUS.NA ? (dark ? COLORS.dark700 : COLORS.gray50) :
    card;
  const rowBorder =
    status === STATUS.PASS ? (dark ? '#166534' : '#86efac') :
    status === STATUS.FAIL ? (dark ? '#991b1b' : '#fca5a5') :
    status === STATUS.NA ? (dark ? COLORS.dark600 : COLORS.gray200) :
    border;

  function toggle(s) {
    onChange({ ...result, status: status === s ? STATUS.UNCHECKED : s });
  }

  return (
    <View style={[styles.itemCard, { backgroundColor: rowBg, borderColor: rowBorder }]}>
      <View style={styles.itemRow}>
        {/* Pass button */}
        <TouchableOpacity
          style={[styles.statusBtn, status === STATUS.PASS && styles.passBtnActive]}
          onPress={() => toggle(STATUS.PASS)}
          activeOpacity={0.7}
        >
          <Ionicons name="checkmark" size={16} color={status === STATUS.PASS ? COLORS.white : COLORS.gray400} strokeWidth={3} />
        </TouchableOpacity>
        {/* Fail button */}
        <TouchableOpacity
          style={[styles.statusBtn, status === STATUS.FAIL && styles.failBtnActive]}
          onPress={() => toggle(STATUS.FAIL)}
          activeOpacity={0.7}
        >
          <Ionicons name="close" size={16} color={status === STATUS.FAIL ? COLORS.white : COLORS.gray400} />
        </TouchableOpacity>
        {/* N/A button */}
        <TouchableOpacity
          style={[styles.statusBtn, status === STATUS.NA && styles.naBtnActive]}
          onPress={() => toggle(STATUS.NA)}
          activeOpacity={0.7}
        >
          <Text style={{ fontSize: 10, ...FONTS.bold, color: status === STATUS.NA ? COLORS.white : COLORS.gray400 }}>N/A</Text>
        </TouchableOpacity>

        <View style={{ flex: 1, marginLeft: 8 }}>
          <Text style={[styles.itemLabel, {
            color: status === STATUS.FAIL ? '#991b1b' : status === STATUS.NA ? subtext : text,
            textDecorationLine: status === STATUS.NA ? 'line-through' : 'none',
          }]}>
            {item.label}
          </Text>
          {item.detail && (
            <Text style={[styles.itemDetail, { color: subtext }]}>{item.detail}</Text>
          )}
        </View>

        <TouchableOpacity onPress={() => setNoteOpen((v) => !v)} style={{ padding: 4 }}>
          <Ionicons name={noteOpen ? 'chevron-up' : 'chevron-down'} size={16} color={COLORS.gray400} />
        </TouchableOpacity>
      </View>

      {noteOpen && (
        <TextInput
          style={[styles.noteInput, { color: text, borderColor: border, backgroundColor: dark ? COLORS.dark900 : COLORS.white }]}
          placeholder="Note or issue description…"
          placeholderTextColor={COLORS.gray400}
          value={note}
          onChangeText={(t) => onChange({ ...result, note: t })}
          multiline
          numberOfLines={2}
          textAlignVertical="top"
        />
      )}
    </View>
  );
}

export default function InspectionScreen({ navigation, route }) {
  const { inspectionId } = route.params;
  const dark = useColorScheme() === 'dark';
  const { getInspection, saveInspection } = useInspections();
  const [inspection, setInspection] = useState(null);
  const [sectionIdx, setSectionIdx] = useState(0);
  const tabScrollRef = useRef(null);
  const bg = dark ? COLORS.dark900 : COLORS.gray50;
  const card = dark ? COLORS.dark800 : COLORS.white;
  const text = dark ? COLORS.gray100 : COLORS.gray900;
  const border = dark ? COLORS.dark700 : COLORS.gray200;

  useEffect(() => {
    const insp = getInspection(inspectionId);
    if (insp) setInspection(insp);
  }, [inspectionId]);

  // Scroll tabs to keep active tab visible
  useEffect(() => {
    if (tabScrollRef.current) {
      tabScrollRef.current.scrollTo({ x: sectionIdx * 90, animated: true });
    }
  }, [sectionIdx]);

  if (!inspection) return null;

  const totalItems = INSPECTION_SECTIONS.flatMap((s) => s.items).length;
  const doneItems = Object.values(inspection.results).filter(
    (r) => r.status !== STATUS.UNCHECKED
  ).length;
  const globalPct = doneItems / totalItems;

  const section = INSPECTION_SECTIONS[sectionIdx];
  const isFirst = sectionIdx === 0;
  const isLast = sectionIdx === INSPECTION_SECTIONS.length - 1;

  function updateResult(itemId, result) {
    setInspection((prev) => ({ ...prev, results: { ...prev.results, [itemId]: result } }));
  }

  function handleSave(finish = false) {
    const saved = saveInspection(inspection);
    if (finish) navigation.replace('Result', { inspectionId: saved.id });
  }

  function getSectionStatus(sec) {
    const hasFail = sec.items.some((i) => inspection.results[i.id]?.status === STATUS.FAIL);
    const allDone = sec.items.every((i) => inspection.results[i.id]?.status !== STATUS.UNCHECKED);
    if (hasFail) return 'fail';
    if (allDone) return 'pass';
    return 'pending';
  }

  const sectionDone = section.items.filter(
    (i) => inspection.results[i.id]?.status !== STATUS.UNCHECKED
  ).length;
  const sectionPct = sectionDone / section.items.length;
  const sectionFail = section.items.filter(
    (i) => inspection.results[i.id]?.status === STATUS.FAIL
  ).length;

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: bg }]} edges={['top', 'bottom']}>
      {/* Global progress */}
      <View style={[styles.topBar, { backgroundColor: card, borderBottomColor: border }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <TouchableOpacity
            onPress={() => { handleSave(false); navigation.goBack(); }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}
          >
            <Ionicons name="chevron-back" size={18} color={COLORS.primary} />
            <Text style={{ color: COLORS.primary, fontSize: 14, ...FONTS.medium }}>Home</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 12, color: COLORS.gray400 }}>{doneItems}/{totalItems} items</Text>
          <TouchableOpacity
            onPress={() => handleSave(false)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
          >
            <Ionicons name="save-outline" size={16} color={COLORS.gray500} />
            <Text style={{ color: COLORS.gray500, fontSize: 13, ...FONTS.medium }}>Save</Text>
          </TouchableOpacity>
        </View>
        <ProgressBar value={globalPct} color={COLORS.primary} />
      </View>

      {/* Section tabs */}
      <ScrollView
        ref={tabScrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.tabBar, { backgroundColor: card, borderBottomColor: border }]}
        contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 8, gap: 6 }}
      >
        {INSPECTION_SECTIONS.map((sec, idx) => {
          const secStatus = getSectionStatus(sec);
          const isActive = idx === sectionIdx;
          return (
            <TouchableOpacity
              key={sec.id}
              onPress={() => setSectionIdx(idx)}
              style={[
                styles.tab,
                isActive && { backgroundColor: COLORS.primary },
                !isActive && secStatus === 'fail' && { backgroundColor: COLORS.failLight, borderWidth: 1, borderColor: '#fca5a5' },
                !isActive && secStatus === 'pass' && { backgroundColor: COLORS.passLight },
                !isActive && secStatus === 'pending' && { backgroundColor: dark ? COLORS.dark700 : COLORS.gray100 },
              ]}
              activeOpacity={0.7}
            >
              <Ionicons
                name={sec.icon}
                size={13}
                color={isActive ? COLORS.white : secStatus === 'fail' ? COLORS.fail : secStatus === 'pass' ? COLORS.pass : COLORS.gray500}
              />
              <Text style={[
                styles.tabText,
                { color: isActive ? COLORS.white : secStatus === 'fail' ? COLORS.fail : secStatus === 'pass' ? COLORS.pass : dark ? COLORS.gray400 : COLORS.gray600 }
              ]}>
                {sec.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Section header */}
      <View style={[styles.sectionHeader, { backgroundColor: bg }]}>
        <View style={[styles.sectionIcon, { backgroundColor: section.colorLight }]}>
          <Ionicons name={section.icon} size={18} color={section.color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.sectionTitle, { color: text }]}>{section.label}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
            {sectionFail > 0 && (
              <Text style={{ fontSize: 11, color: COLORS.fail, ...FONTS.bold }}>
                {sectionFail} issue{sectionFail > 1 ? 's' : ''}
              </Text>
            )}
            <Text style={{ fontSize: 11, color: COLORS.gray400 }}>{sectionDone}/{section.items.length}</Text>
            <View style={{ flex: 1 }}>
              <ProgressBar value={sectionPct} color={sectionFail > 0 ? COLORS.fail : COLORS.pass} />
            </View>
          </View>
        </View>
      </View>

      {/* Items */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 14, paddingBottom: 8 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {section.items.map((item) => (
          <ChecklistItem
            key={item.id}
            item={item}
            result={inspection.results[item.id] || { status: STATUS.UNCHECKED, note: '' }}
            onChange={(r) => updateResult(item.id, r)}
            dark={dark}
          />
        ))}

        {isLast && (
          <View style={{ marginTop: 8 }}>
            <Text style={[styles.notesLabel, { color: dark ? COLORS.gray300 : COLORS.gray700 }]}>
              Overall Notes
            </Text>
            <TextInput
              style={[styles.overallNotes, {
                color: dark ? COLORS.gray100 : COLORS.gray900,
                borderColor: dark ? COLORS.dark700 : COLORS.gray200,
                backgroundColor: dark ? COLORS.dark800 : COLORS.white,
              }]}
              placeholder="General observations, follow-up actions…"
              placeholderTextColor={COLORS.gray400}
              value={inspection.notes}
              onChangeText={(t) => setInspection((prev) => ({ ...prev, notes: t }))}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        )}
      </ScrollView>

      {/* Bottom nav */}
      <View style={[styles.bottomBar, { backgroundColor: card, borderTopColor: border }]}>
        <TouchableOpacity
          style={[styles.navBtn, { borderColor: border, opacity: isFirst ? 0.4 : 1 }]}
          onPress={() => setSectionIdx((s) => s - 1)}
          disabled={isFirst}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back" size={18} color={dark ? COLORS.gray300 : COLORS.gray600} />
          <Text style={[styles.navBtnText, { color: dark ? COLORS.gray300 : COLORS.gray600 }]}>Prev</Text>
        </TouchableOpacity>

        {!isLast ? (
          <TouchableOpacity
            style={styles.nextBtn}
            onPress={() => setSectionIdx((s) => s + 1)}
            activeOpacity={0.85}
          >
            <Text style={styles.nextBtnText}>Next Section</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.white} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.nextBtn, { backgroundColor: COLORS.pass }]}
            onPress={() => handleSave(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="checkmark-circle" size={18} color={COLORS.white} />
            <Text style={styles.nextBtnText}>Finish</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  tabBar: { borderBottomWidth: 1, flexGrow: 0 },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  tabText: { fontSize: 12, ...FONTS.semibold },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sectionIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: { fontSize: 15, ...FONTS.bold },

  itemCard: {
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: 12,
    marginBottom: 8,
  },
  itemRow: { flexDirection: 'row', alignItems: 'center' },
  statusBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.gray100,
    marginRight: 4,
  },
  passBtnActive: { backgroundColor: COLORS.pass },
  failBtnActive: { backgroundColor: COLORS.fail },
  naBtnActive: { backgroundColor: COLORS.na },
  itemLabel: { fontSize: 14, ...FONTS.medium, lineHeight: 18 },
  itemDetail: { fontSize: 11, marginTop: 2, lineHeight: 15 },
  noteInput: {
    marginTop: 8,
    marginLeft: 100,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: 10,
    fontSize: 13,
    minHeight: 56,
  },

  notesLabel: { fontSize: 13, ...FONTS.semibold, marginBottom: 6 },
  overallNotes: {
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: 12,
    fontSize: 14,
    minHeight: 100,
    marginBottom: 8,
  },

  bottomBar: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    paddingBottom: 8,
    borderTopWidth: 1,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  navBtnText: { fontSize: 14, ...FONTS.medium },
  nextBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    paddingVertical: 13,
    ...SHADOW.md,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.4,
  },
  nextBtnText: { color: COLORS.white, fontSize: 15, ...FONTS.bold },
});
