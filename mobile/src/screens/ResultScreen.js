import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Share, useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, RADIUS, SHADOW } from '../theme';
import { INSPECTION_SECTIONS, STATUS } from '../data/inspectionItems';
import { useInspections } from '../hooks/useInspections';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
}
function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export default function ResultScreen({ navigation, route }) {
  const { inspectionId } = route.params;
  const dark = useColorScheme() === 'dark';
  const { getInspection } = useInspections();
  const [inspection, setInspection] = useState(null);
  const bg = dark ? COLORS.dark900 : COLORS.gray50;
  const card = dark ? COLORS.dark800 : COLORS.white;
  const text = dark ? COLORS.gray100 : COLORS.gray900;
  const subtext = dark ? COLORS.gray400 : COLORS.gray500;
  const border = dark ? COLORS.dark700 : COLORS.gray200;

  useEffect(() => {
    const insp = getInspection(inspectionId);
    if (insp) setInspection(insp);
  }, [inspectionId]);

  if (!inspection) return null;

  const { results, overallStatus, date, mileage, notes } = inspection;

  const allItems = INSPECTION_SECTIONS.flatMap((s) =>
    s.items.map((i) => ({ ...i, sectionLabel: s.label, sectionColor: s.color }))
  );

  const failed = allItems.filter((i) => results[i.id]?.status === STATUS.FAIL);
  const passed = allItems.filter((i) => results[i.id]?.status === STATUS.PASS);
  const na = allItems.filter((i) => results[i.id]?.status === STATUS.NA);
  const unchecked = allItems.filter((i) => results[i.id]?.status === STATUS.UNCHECKED);

  const isPassed = overallStatus === 'passed';
  const headerColor = isPassed ? COLORS.pass : COLORS.fail;
  const headerLight = isPassed ? COLORS.passLight : COLORS.failLight;

  async function handleShare() {
    const lines = [
      '2020 Ford F-250 Super Duty – Inspection Report',
      `Date: ${formatDate(date)} at ${formatTime(date)}`,
      mileage ? `Mileage: ${Number(mileage).toLocaleString()} mi` : '',
      `Overall: ${overallStatus.toUpperCase()}`,
      '',
      failed.length > 0 ? '--- FAILED ---' : '',
      ...failed.map((i) => `✗ ${i.sectionLabel}: ${i.label}\n  ${results[i.id]?.note || ''}`),
      '',
      passed.length > 0 ? '--- PASSED ---' : '',
      ...passed.map((i) => `✓ ${i.label}`),
      '',
      notes ? `Notes:\n${notes}` : '',
    ].filter(Boolean).join('\n');

    await Share.share({ message: lines, title: 'F-250 Inspection Report' });
  }

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: bg }]} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Result card */}
        <View style={[styles.resultCard, { backgroundColor: headerColor, ...SHADOW.lg, shadowColor: headerColor, shadowOpacity: 0.4 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <Ionicons
              name={isPassed ? 'checkmark-circle' : 'warning'}
              size={40}
              color="rgba(255,255,255,0.9)"
            />
            <View>
              <Text style={styles.resultTitle}>
                {isPassed ? 'Inspection Passed!' : overallStatus === 'incomplete' ? 'Incomplete' : 'Issues Found'}
              </Text>
              <Text style={styles.resultDate}>{formatDate(date)}</Text>
              <Text style={styles.resultTime}>{formatTime(date)}</Text>
            </View>
          </View>
          {mileage ? <Text style={styles.resultMileage}>{Number(mileage).toLocaleString()} miles</Text> : null}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{passed.length}</Text>
              <Text style={styles.statLabel}>Passed</Text>
            </View>
            <View style={[styles.statDivider]} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: '#fca5a5' }]}>{failed.length}</Text>
              <Text style={styles.statLabel}>Failed</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { opacity: 0.6 }]}>{na.length}</Text>
              <Text style={styles.statLabel}>N/A</Text>
            </View>
            {unchecked.length > 0 && (
              <>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={[styles.statNumber, { color: '#fde68a' }]}>{unchecked.length}</Text>
                  <Text style={styles.statLabel}>Skipped</Text>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Failed items */}
        {failed.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <Ionicons name="warning" size={14} color={COLORS.fail} />
              <Text style={[styles.sectionTitle, { color: COLORS.fail }]}>Failed Items</Text>
            </View>
            {failed.map((item) => (
              <View
                key={item.id}
                style={[styles.failCard, { backgroundColor: dark ? 'rgba(220,38,38,0.12)' : COLORS.failLight, borderColor: dark ? '#991b1b' : '#fca5a5' }]}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.failSection, { color: dark ? '#f87171' : '#dc2626' }]}>{item.sectionLabel}</Text>
                    <Text style={[styles.failLabel, { color: dark ? '#fca5a5' : '#991b1b' }]}>{item.label}</Text>
                    {item.detail && (
                      <Text style={[styles.failDetail, { color: dark ? '#f87171' : '#b91c1c' }]}>{item.detail}</Text>
                    )}
                    {results[item.id]?.note ? (
                      <Text style={[styles.failNote, { color: dark ? '#fca5a5' : '#dc2626' }]}>
                        "{results[item.id].note}"
                      </Text>
                    ) : null}
                  </View>
                  <View style={[styles.badge, { backgroundColor: COLORS.fail }]}>
                    <Text style={styles.badgeText}>FAIL</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Passed items collapsed list */}
        {passed.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <Ionicons name="checkmark-circle" size={14} color={COLORS.pass} />
              <Text style={[styles.sectionTitle, { color: COLORS.pass }]}>Passed Items</Text>
            </View>
            <View style={[styles.passedCard, { backgroundColor: card, borderColor: border }]}>
              {passed.map((item, idx) => (
                <View key={item.id} style={[styles.passedRow, idx < passed.length - 1 && { borderBottomWidth: 1, borderBottomColor: border }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.passedSection, { color: subtext }]}>{item.sectionLabel}</Text>
                    <Text style={[styles.passedLabel, { color: text }]}>{item.label}</Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: COLORS.pass }]}>
                    <Text style={styles.badgeText}>PASS</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Notes */}
        {notes ? (
          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <Ionicons name="document-text" size={14} color={subtext} />
              <Text style={[styles.sectionTitle, { color: subtext }]}>Notes</Text>
            </View>
            <View style={[styles.notesCard, { backgroundColor: card, borderColor: border }]}>
              <Text style={[styles.notesText, { color: text }]}>{notes}</Text>
            </View>
          </View>
        ) : null}

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, { borderColor: border, backgroundColor: card }]}
            onPress={() => navigation.navigate('Inspection', { inspectionId })}
            activeOpacity={0.75}
          >
            <Ionicons name="pencil" size={16} color={dark ? COLORS.gray300 : COLORS.gray600} />
            <Text style={[styles.actionText, { color: dark ? COLORS.gray300 : COLORS.gray700 }]}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { borderColor: border, backgroundColor: card }]}
            onPress={handleShare}
            activeOpacity={0.75}
          >
            <Ionicons name="share-outline" size={16} color={dark ? COLORS.gray300 : COLORS.gray600} />
            <Text style={[styles.actionText, { color: dark ? COLORS.gray300 : COLORS.gray700 }]}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.homeBtn]}
            onPress={() => navigation.popToTop()}
            activeOpacity={0.85}
          >
            <Ionicons name="home" size={16} color={COLORS.white} />
            <Text style={styles.homeBtnText}>Home</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  resultCard: {
    borderRadius: RADIUS.xl,
    padding: 20,
    marginBottom: 20,
  },
  resultTitle: { fontSize: 22, ...FONTS.bold, color: COLORS.white },
  resultDate: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  resultTime: { fontSize: 12, color: 'rgba(255,255,255,0.55)' },
  resultMileage: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginBottom: 12 },
  statsRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)', paddingTop: 14 },
  statItem: { flex: 1, alignItems: 'center' },
  statNumber: { fontSize: 24, ...FONTS.bold, color: COLORS.white },
  statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 4 },

  section: { marginBottom: 16 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  sectionTitle: { fontSize: 11, ...FONTS.bold, textTransform: 'uppercase', letterSpacing: 0.8 },

  failCard: {
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginBottom: 8,
  },
  failSection: { fontSize: 11, ...FONTS.bold, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 },
  failLabel: { fontSize: 15, ...FONTS.semibold },
  failDetail: { fontSize: 12, marginTop: 2 },
  failNote: { fontSize: 13, marginTop: 6, fontStyle: 'italic' },

  badge: { borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 3, marginLeft: 8, alignSelf: 'flex-start' },
  badgeText: { color: COLORS.white, fontSize: 10, ...FONTS.bold },

  passedCard: { borderWidth: 1, borderRadius: RADIUS.lg, overflow: 'hidden' },
  passedRow: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  passedSection: { fontSize: 10, ...FONTS.semibold, textTransform: 'uppercase', marginBottom: 1 },
  passedLabel: { fontSize: 13, ...FONTS.medium },

  notesCard: { borderWidth: 1, borderRadius: RADIUS.lg, padding: 14 },
  notesText: { fontSize: 14, lineHeight: 22 },

  actions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: RADIUS.lg, paddingHorizontal: 14, paddingVertical: 12 },
  actionText: { fontSize: 14, ...FONTS.medium },
  homeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: 13, ...SHADOW.md, shadowColor: COLORS.primary, shadowOpacity: 0.4 },
  homeBtnText: { color: COLORS.white, fontSize: 14, ...FONTS.bold },
});
