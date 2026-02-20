import { useDashboardStats } from "@/features/dashboard/queries";
import { useRecentDrives } from "@/features/drives/queries";
import { formatBytes } from "@/features/files/utils";
import { DRIVE_ROLES } from "@/lib/constants";
import type { DriveResponse } from "@/features/drives/types";

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

function storagePercent(used: number, limit: number): number {
  if (limit === 0) return 0;
  return Math.min(Math.round((used / limit) * 100), 100);
}

export function useDashboard() {
  const statsQuery = useDashboardStats();
  const recentDrivesQuery = useRecentDrives();

  const stats = statsQuery.data;
  const recentDrives = recentDrivesQuery.data ?? [];

  const isLoading = statsQuery.isLoading || recentDrivesQuery.isLoading;

  const storageUsedFormatted = stats
    ? formatBytes(stats.totalStorageUsedBytes)
    : "0 B";
  const storageLimitFormatted = stats
    ? formatBytes(stats.totalStorageLimitBytes)
    : "0 B";
  const storagePct = stats
    ? storagePercent(stats.totalStorageUsedBytes, stats.totalStorageLimitBytes)
    : 0;

  const formattedRecentDrives = recentDrives
    .slice(0, 3)
    .map((drive: DriveResponse) => ({
      ...drive,
      timeAgo: formatTimeAgo(drive.updatedAt),
      isShared: drive.currentUserRole !== DRIVE_ROLES.OWNER,
    }));

  return {
    stats,
    isLoading,
    storageUsedFormatted,
    storageLimitFormatted,
    storagePct,
    recentDrives: formattedRecentDrives,
  };
}
