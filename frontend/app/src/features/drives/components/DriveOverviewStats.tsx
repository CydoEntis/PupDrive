import { Folder, FileText, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface DriveOverviewStatsProps {
  stats: {
    totalDrives: number;
    totalFiles: number;
    totalMembers: number;
  };
}

export function DriveOverviewStats({ stats }: DriveOverviewStatsProps) {
  const cards = [
    { label: "Drives", value: stats.totalDrives, icon: Folder },
    { label: "Files", value: stats.totalFiles, icon: FileText },
    { label: "Members", value: stats.totalMembers, icon: Users },
  ];

  return (
    <Card>
      <CardContent className="pt-6">
        <h3 className="mb-4 text-sm font-medium text-muted-foreground">
          Drive Overview
        </h3>
        <div className="grid grid-cols-3 gap-3 sm:gap-6">
          {cards.map((card) => (
            <div key={card.label} className="flex items-center gap-2 sm:gap-3">
              <div className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <card.icon className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold">{card.value}</p>
                <p className="text-xs text-muted-foreground">{card.label}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
