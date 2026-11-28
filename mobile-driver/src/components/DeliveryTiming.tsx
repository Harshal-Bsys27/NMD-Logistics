import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { DriverAssignment } from '../types';
import { useAppTheme } from '../theme';

export type DeliveryTimingStatus = 'overdue' | 'at_risk' | 'scheduled';

export interface DeliveryTimingState {
  dueAt: number;
  status: DeliveryTimingStatus;
}

const activeStatuses = new Set<DriverAssignment['status']>([
  'pending',
  'accepted',
  'in_progress',
]);
const atRiskWindowMilliseconds = 60 * 60 * 1000;

export function getDeliveryTiming(
  assignment: DriverAssignment,
  now: number,
): DeliveryTimingState | null {
  if (!activeStatuses.has(assignment.status)) return null;

  const expectedTime = assignment.order.expected_delivery_time
    ? Date.parse(assignment.order.expected_delivery_time)
    : Number.NaN;
  const startedAt = assignment.started_at ? Date.parse(assignment.started_at) : Number.NaN;
  const duration = assignment.estimated_duration_minutes;
  const estimatedArrival = assignment.status === 'in_progress'
    && Number.isFinite(startedAt)
    && duration != null
    && Number.isFinite(duration)
    && duration >= 0
    ? startedAt + duration * 60_000
    : Number.NaN;
  const dueAt = Number.isFinite(expectedTime) ? expectedTime : estimatedArrival;

  if (!Number.isFinite(dueAt)) return null;
  return {
    dueAt,
    status: dueAt <= now
      ? 'overdue'
      : dueAt <= now + atRiskWindowMilliseconds
        ? 'at_risk'
        : 'scheduled',
  };
}

export default function DeliveryTiming({
  assignment,
  now,
}: {
  assignment: DriverAssignment;
  now: number;
}) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const timing = getDeliveryTiming(assignment, now);
  if (!timing) return null;

  const expectedAt = new Date(timing.dueAt).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
  const badgeLabel = timing.status === 'overdue'
    ? 'Overdue'
    : timing.status === 'at_risk'
      ? 'Due within 1 hour'
      : null;

  return (
    <View style={styles.container}>
      <View style={styles.textContainer}>
        <Text style={styles.label}>EXPECTED DELIVERY</Text>
        <Text numberOfLines={1} style={styles.expectedAt}>{expectedAt}</Text>
      </View>
      {badgeLabel ? (
        <View style={[styles.badge, timing.status === 'overdue' ? styles.overdueBadge : styles.atRiskBadge]}>
          <Text
            accessibilityLabel={timing.status === 'overdue' ? 'Delivery overdue' : 'Delivery due within one hour'}
            style={[styles.badgeText, { color: timing.status === 'overdue' ? colors.danger : colors.warning }]}
          >
            {badgeLabel}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useAppTheme>['colors']) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.background,
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginTop: 9,
  },
  textContainer: {
    minWidth: 0,
    flex: 1,
    gap: 3,
  },
  label: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  expectedAt: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  badge: {
    borderRadius: 99,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  overdueBadge: {
    backgroundColor: colors.paleRed,
  },
  atRiskBadge: {
    backgroundColor: colors.paleGold,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
});
