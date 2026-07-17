import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Alert, useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, RADIUS, SHADOW } from '../theme';
import { STATUS } from '../data/inspectionItems';
import { useInspections } from '../hooks/useInspections';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}
function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

const STATUS_MAP = {
  passed:       { icon: 'checkmark-circle', color: COLORS.pass },
  issues:       { icon: 'warning', color: COLORS.fail },
  incomplete:   { icon: 'time', color: '#d97706' },
  'in-progress':{ icon: 'time', color: '#3b82f6' },
};

export default function HistoryScreen({ navigation }) {
  const dark = useColorScheme() === 'dark';
  const { inspections, deleteInspection } = useInspections();
  const bg = dark ? COLORS.dark900 : COLORS.gray50;
  const card = dark ? COLORS.dark800 : COLORS.white;
  const text = dark ? COLORS.gray100 : COLORS.gray900;
  const subtext = dark ? COLORS.gray400 : COLORS.gray500;
  const border = dark ? COLORS.dark700 : COLORS.gray200;

  function handleDelete(id) {
    Alert.alert('Delete Inspection', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteInspection(id) },
    ]);
  }

  function renderItem({ item: insp }) {
    const failCount = Object.values(insp.results).filter((r) => r.status === STATUS.FAIL).length;
    const passCount = Object.values(insp.results).filter((r) => r.status === STATUS.PASS).length;
    const { icon, color } = STATUS_MAP[insp.overallStatus] || STATUS_MAP.incomplete;

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: card, borderColor: border }]}
        onPress={() => navigation.navigate('HomeTab', { screen: 'Result', params: { inspectionId: insp.id } })}
        activeOpacity={0.75}
      >
        <View style={[styles.iconWrap, { backgroundColor: color + '20' }]}>
          <Ionicons name={icon} size={22} color={color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.dateText, { color: text }]}>{formatDate(insp.date)}</Text>
          <Text style={[styles.timeText, { color: subtext }]}>{formatTime(insp.date)}</Text>
          {insp.mileage ? (
            <Text style={[styles.miText, { color: subtext }]}>{Number(insp.mileage).toLocaleString()} mi</Text>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
            {passCount > 0 && (
              <Text style={{ fontSize: 12, color: COLORS.pass, ...FONTS.medium }}>{passCount} passed</Text>
            )}
            {failCount > 0 && (
              <Text style={{ fontSize: 12, color: COLORS.fail, ...FONTS.bold }}>{failCount} failed</Text>
            )}
          </View>
        </View>
        <TouchableOpacity
          onPress={() => handleDelete(insp.id)}
          style={styles.deleteBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="trash-outline" size={16} color={COLORS.gray400} />
        </TouchableOpacity>
        <Ionicons name="chevron-forward" size={16} color={COLORS.gray300} />
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: bg }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: border }]}>
        <Text style={[styles.headerTitle, { color: text }]}>History</Text>
        <Text style={[styles.headerCount, { color: subtext }]}>{inspections.length} inspection{inspections.length !== 1 ? 's' : ''}</Text>
      </View>

      {inspections.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="document-text-outline" size={56} color={COLORS.gray300} />
          <Text style={[styles.emptyText, { color: subtext }]}>No inspections yet</Text>
          <TouchableOpacity onPress={() => navigation.navigate('HomeTab')}>
            <Text style={{ color: COLORS.primary, fontSize: 14, ...FONTS.semibold, marginTop: 8 }}>
              Start your first inspection
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={inspections}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 14, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  headerTitle: { fontSize: 22, ...FONTS.bold },
  headerCount: { fontSize: 14 },

  card: {
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...SHADOW.sm,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateText: { fontSize: 15, ...FONTS.semibold },
  timeText: { fontSize: 12, marginTop: 1 },
  miText: { fontSize: 12, marginTop: 1 },
  deleteBtn: { padding: 6, marginRight: 2 },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 60 },
  emptyText: { fontSize: 16, ...FONTS.semibold, marginTop: 12 },
});
