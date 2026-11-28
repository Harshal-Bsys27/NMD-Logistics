import type { Assignment, DeliveryPersonnel, Order } from '@/types';

export type DeliveryHealthStatus = 'at_risk' | 'overdue';

export interface DeliveryHealthItem {
  order: Order;
  assignment: Assignment | null;
  driver: DeliveryPersonnel | null;
  dueAt: number;
  status: DeliveryHealthStatus;
}

const activeOrderStatuses = new Set<Order['status']>([
  'pending',
  'confirmed',
  'assigned',
  'picked_up',
  'in_transit',
]);

const activeAssignmentStatuses = new Set<Assignment['status']>([
  'pending',
  'accepted',
  'in_progress',
]);

const assignmentStatusPriority: Record<Assignment['status'], number> = {
  in_progress: 0,
  accepted: 1,
  pending: 2,
  completed: 3,
  failed: 4,
  rejected: 5,
  cancelled: 6,
};

const atRiskWindowMilliseconds = 60 * 60 * 1000;

export function getDeliveryHealth(
  orders: Order[],
  assignments: Assignment[],
  drivers: DeliveryPersonnel[],
  now: number,
): DeliveryHealthItem[] {
  const activeAssignmentsByOrder = new Map<string, Assignment>();

  for (const assignment of assignments) {
    if (!activeAssignmentStatuses.has(assignment.status)) continue;

    const current = activeAssignmentsByOrder.get(assignment.order_id);
    if (
      !current
      || assignmentStatusPriority[assignment.status] < assignmentStatusPriority[current.status]
      || (
        assignment.status === current.status
        && (Date.parse(assignment.assigned_at) || 0) > (Date.parse(current.assigned_at) || 0)
      )
    ) {
      activeAssignmentsByOrder.set(assignment.order_id, assignment);
    }
  }

  const driversById = new Map(drivers.map((driver) => [driver.id, driver]));

  return orders.flatMap((order) => {
    if (!activeOrderStatuses.has(order.status)) return [];

    const assignment = activeAssignmentsByOrder.get(order.id) ?? null;
    const expectedTime = order.expected_delivery_time
      ? Date.parse(order.expected_delivery_time)
      : Number.NaN;
    const startedAt = assignment?.started_at ? Date.parse(assignment.started_at) : Number.NaN;
    const duration = assignment?.estimated_duration_minutes ?? Number.NaN;
    const estimatedArrival = assignment?.status === 'in_progress'
      && Number.isFinite(startedAt)
      && Number.isFinite(duration)
      && duration >= 0
      ? startedAt + duration * 60_000
      : Number.NaN;
    const dueAt = Number.isFinite(expectedTime) ? expectedTime : estimatedArrival;

    if (!Number.isFinite(dueAt) || dueAt > now + atRiskWindowMilliseconds) return [];

    const status: DeliveryHealthStatus = dueAt <= now ? 'overdue' : 'at_risk';
    return [{
      order,
      assignment,
      driver: assignment ? driversById.get(assignment.personnel_id) ?? null : null,
      dueAt,
      status,
    }];
  }).sort((left, right) => left.dueAt - right.dueAt);
}
