import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardStats } from "@/features/dashboard/queries";
import { formatBytes } from "@/features/files/utils";

export function NavStorage() {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) {
    return (
      <SidebarGroup>
        <SidebarGroupLabel>Storage</SidebarGroupLabel>
        <SidebarGroupContent>
          <div className="min-w-0 overflow-hidden px-2 space-y-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-2 w-full rounded-full" />
          </div>
        </SidebarGroupContent>
      </SidebarGroup>
    );
  }

  if (!stats) return null;

  const used = stats.totalStorageUsedBytes;
  const limit = stats.totalStorageLimitBytes;
  const pct = limit > 0 ? Math.min(Math.round((used / limit) * 100), 100) : 0;

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Storage</SidebarGroupLabel>
      <SidebarGroupContent>
        <div className="min-w-0 overflow-hidden px-2 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="truncate">{formatBytes(used)} used</span>
            <span className="shrink-0">{formatBytes(limit)}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{
                width: `${pct}%`,
                backgroundColor:
                  pct > 90 ? "#ef4444" : pct > 70 ? "#f59e0b" : undefined,
              }}
            />
          </div>
        </div>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
