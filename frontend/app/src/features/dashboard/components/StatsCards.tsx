import { HardDrive, FileText, FolderOpen, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { DashboardStatsResponse } from "@/features/dashboard/types";

interface StatsCardsProps {
  stats: DashboardStatsResponse | undefined;
  isLoading: boolean;
  storageUsedFormatted: string;
  storageLimitFormatted: string;
  storagePct: number;
}

export function StatsCards({
  stats,
  isLoading,
  storageUsedFormatted,
  storageLimitFormatted,
  storagePct,
}: StatsCardsProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="mb-2 h-7 w-32" />
              <Skeleton className="h-3 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: "Total Storage",
      value: storageUsedFormatted,
      subtitle: `of ${storageLimitFormatted} used`,
      icon: HardDrive,
      progress: storagePct,
    },
    {
      title: "Total Files",
      value: stats?.totalFiles?.toLocaleString() ?? "0",
      subtitle: "Across all drives",
      icon: FileText,
      progress: null,
    },
    {
      title: "Active Drives",
      value: stats?.totalDrives?.toString() ?? "0",
      subtitle: `${stats?.sharedDrives ?? 0} shared with you`,
      icon: FolderOpen,
      progress: null,
    },
    {
      title: "Team Members",
      value: stats?.totalMembers?.toString() ?? "0",
      subtitle: "Across all drives",
      icon: Users,
      progress: null,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            {card.progress !== null && (
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{
                    width: `${card.progress}%`,
                    backgroundColor:
                      card.progress > 90
                        ? "#ef4444"
                        : card.progress > 70
                          ? "#f59e0b"
                          : undefined,
                  }}
                />
              </div>
            )}
            <p className="mt-1 text-xs text-muted-foreground">{card.subtitle}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
