import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, RADIUS, SHADOW } from '../theme';
import { VEHICLE, STATUS, INSPECTION_SECTIONS } from '../data/inspectionItems';
import { useInspections } from '../hooks/useInspections';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

function OverallBadge({ status, dark }) {
  const config = {
    passed: { icon: 'checkmark-circle', color: COLORS.pass, label: 'Passed' },
    issues: { icon: 'warning', color: COLORS.fail, label: 'Issues' },
    incomplete: { icon: 'time', color: '#d97706', label: 'Incomplete' },
    'in-progress': { icon: 'time', color: '#3b82f6', label: 'In Progress' },
  };
  const { icon, color, label } = config[status] || config.incomplete;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Ionicons name={icon} size={14} color={color} />
      <Text style={{ color, fontSize: 12, ...FONTS.semibold }}>{label}</Text>
    </View>
  );
}

export default function DashboardScreen({ navigation }) {
  const dark = useColorScheme() === 'dark';
  const [mileage, setMileage] = useState('');
  const { inspections, createInspection, saveInspection } = useInspections();
  const bg = dark ? COLORS.dark900 : COLORS.gray50;
  const card = dark ? COLORS.dark800 : COLORS.white;
  const text = dark ? COLORS.gray100 : COLORS.gray900;
  const subtext = dark ? COLORS.gray400 : COLORS.gray500;
  const border = dark ? COLORS.dark700 : COLORS.gray200;

  function startInspection() {
    const insp = createInspection(mileage);
    saveInspection(insp);
    navigation.navigate('Inspection', { inspectionId: insp.id });
  }

  const recent = inspections.slice(0, 3);

  // Collect recent failed items across all inspections
  const recentIssues = [];
  for (const insp of inspections.slice(0, 5)) {
    for (const [id, r] of Object.entries(insp.results)) {
      if (r.status === STATUS.FAIL) {
        const label = findItemLabel(id);
        recentIssues.push({ id, label, note: r.note, date: insp.date, inspId: insp.id });
      }
    }
    if (recentIssues.length >= 4) break;
  }

  function findItemLabel(id) {
    for (const sec of INSPECTION_SECTIONS) {
      const item = sec.items.find((i) => i.id === id);
      if (item) return item.label;
    }
    return id;
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]} edges={['top']}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Vehicle Card */}
        <View style={styles.vehicleCard}>
          <View style={styles.vehicleHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.vehicleYear}>{VEHICLE.year} · {VEHICLE.trim}</Text>
              <Text style={styles.vehicleName}>{VEHICLE.make}</Text>
              <Text style={styles.vehicleModel}>{VEHICLE.model}</Text>
              <Text style={styles.vehicleEngine}>{VEHICLE.engine}</Text>
            </View>
            <View style={styles.truckIconWrap}>
              <Ionicons name="car-sport" size={36} color="rgba(255,255,255,0.4)" />
            </View>
          </View>

          <View style={styles.mileageRow}>
            <Text style={styles.mileageLabel}>Current Mileage</Text>
            <TextInput
              style={styles.mileageInput}
              placeholder="e.g. 48,500"
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={mileage}
              onChangeText={setMileage}
              keyboardType="numeric"
              returnKeyType="done"
            />
          </View>
        </View>

        {/* Start Button */}
        <TouchableOpacity style={styles.startBtn} onPress={startInspection} activeOpacity={0.85}>
          <Ionicons name="clipboard" size={20} color={COLORS.white} />
          <Text style={styles.startBtnText}>Start New Inspection</Text>
        </TouchableOpacity>

        {/* Recent Issues */}
        {recentIssues.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: COLORS.fail }]}>
              Recent Issues
            </Text>
            {recentIssues.map(({ id, label, note, date, inspId }) => (
              <TouchableOpacity
                key={`${inspId}-${id}`}
                style={[styles.issueCard, { backgroundColor: COLORS.failLight, borderColor: '#fca5a5' }]}
                onPress={() => navigation.navigate('Result', { inspectionId: inspId })}
                activeOpacity={0.75}
              >
                <Ionicons name="warning" size={16} color={COLORS.fail} style={{ marginTop: 2 }} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.issueLabel, { color: '#991b1b' }]}>{label}</Text>
                  {note ? <Text style={[styles.issueNote, { color: '#b91c1c' }]}>{note}</Text> : null}
                  <Text style={[styles.issueDate, { color: '#dc2626' }]}>{formatDate(date)}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#fca5a5" />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Recent Inspections */}
        {recent.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.sectionTitle, { color: subtext }]}>Recent Inspections</Text>
              <TouchableOpacity onPress={() => navigation.navigate('HistoryTab')}>
                <Text style={{ color: COLORS.primary, fontSize: 13, ...FONTS.semibold }}>View all</Text>
              </TouchableOpacity>
            </View>
            {recent.map((insp) => {
              const failCount = Object.values(insp.results).filter((r) => r.status === STATUS.FAIL).length;
              const passCount = Object.values(insp.results).filter((r) => r.status === STATUS.PASS).length;
              return (
                <TouchableOpacity
                  key={insp.id}
                  style={[styles.historyCard, { backgroundColor: card, borderColor: border }]}
                  onPress={() => navigation.navigate('Result', { inspectionId: insp.id })}
                  activeOpacity={0.75}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.historyDate, { color: text }]}>{formatDate(insp.date)}</Text>
                    {insp.mileage ? (
                      <Text style={[styles.historyMi, { color: subtext }]}>
                        {Number(insp.mileage).toLocaleString()} mi
                      </Text>
                    ) : null}
                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                      {passCount > 0 && (
                        <Text style={{ fontSize: 12, color: COLORS.pass, ...FONTS.medium }}>
                          {passCount} passed
                        </Text>
                      )}
                      {failCount > 0 && (
                        <Text style={{ fontSize: 12, color: COLORS.fail, ...FONTS.semibold }}>
                          {failCount} failed
                        </Text>
                      )}
                    </View>
                  </View>
                  <OverallBadge status={insp.overallStatus} dark={dark} />
                  <Ionicons name="chevron-forward" size={16} color={subtext} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {inspections.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="checkmark-circle-outline" size={56} color={COLORS.gray300} />
            <Text style={[styles.emptyText, { color: subtext }]}>No inspections yet</Text>
            <Text style={[styles.emptySubtext, { color: COLORS.gray400 }]}>
              Tap "Start New Inspection" above
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 40 },

  vehicleCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: 20,
    marginBottom: 14,
    ...SHADOW.lg,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.4,
  },
  vehicleHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 },
  vehicleYear: { fontSize: 11, color: 'rgba(255,255,255,0.65)', letterSpacing: 1, ...FONTS.bold, textTransform: 'uppercase', marginBottom: 2 },
  vehicleName: { fontSize: 28, color: COLORS.white, ...FONTS.extrabold, lineHeight: 30 },
  vehicleModel: { fontSize: 18, color: 'rgba(255,255,255,0.85)', ...FONTS.semibold, lineHeight: 22 },
  vehicleEngine: { fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 4 },
  truckIconWrap: { marginLeft: 8, marginTop: 4 },
  mileageLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)', ...FONTS.bold, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  mileageRow: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)', paddingTop: 14 },
  mileageInput: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    color: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },

  startBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
    ...SHADOW.md,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.4,
  },
  startBtnText: { color: COLORS.white, fontSize: 16, ...FONTS.bold },

  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 11, ...FONTS.bold, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },

  issueCard: {
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
  },
  issueLabel: { fontSize: 14, ...FONTS.semibold },
  issueNote: { fontSize: 12, marginTop: 2, fontStyle: 'italic' },
  issueDate: { fontSize: 11, marginTop: 3 },

  historyCard: {
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    ...SHADOW.sm,
  },
  historyDate: { fontSize: 14, ...FONTS.semibold },
  historyMi: { fontSize: 12, marginTop: 1 },

  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 16, ...FONTS.semibold, marginTop: 12 },
  emptySubtext: { fontSize: 13, marginTop: 4 },
});
