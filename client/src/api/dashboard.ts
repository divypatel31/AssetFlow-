import api from "./axios";

export interface DashboardSummary {
  assetsAvailable: number | null; // null for EMPLOYEE role — not a personal metric
  assetsAllocated: number;
  maintenanceToday: number;
  activeBookings: number;
  pendingTransfers: number;
  upcomingReturns: number;
  overdueReturnsCount: number;
}

export interface OverdueReturn {
  id: string;
  assetName: string;
  assetTag: string;
  holderName: string;
  expectedReturnDate: string;
  daysOverdue: number;
}

export interface ActivityLogEntry {
  id: string;
  action: string;
  details: string;
  userId: string;
  createdAt: string;
}

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const { data } = await api.get<DashboardSummary>("/dashboard/summary");
  return data;
}

export async function fetchOverdueReturns(): Promise<OverdueReturn[]> {
  const { data } = await api.get<OverdueReturn[]>("/dashboard/overdue-returns");
  return data;
}

export async function fetchRecentActivity(): Promise<ActivityLogEntry[]> {
  const { data } = await api.get<ActivityLogEntry[]>("/dashboard/recent-activity");
  return data;
}