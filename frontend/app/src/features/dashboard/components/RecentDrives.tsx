import { Link, useNavigate } from "@tanstack/react-router";
import { Users, ArrowRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { DriveResponse } from "@/features/drives/types";

interface FormattedDrive extends DriveResponse {
  timeAgo: string;
  isShared: boolean;
}

interface RecentDrivesProps {
  drives: FormattedDrive[];
  isLoading: boolean;
}

export function RecentDrives({ drives, isLoading }: RecentDrivesProps) {
  const navigate = useNavigate();

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Recent Drives</CardTitle>
        <CardDescription>Your most recently accessed drives</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-lg" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
                <Skeleton className="h-3 w-16" />
              </div>
            ))}
          </div>
        ) : drives.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No recent drives. Create a drive to get started!
          </p>
        ) : (
          <div className="space-y-3">
            {drives.map((drive) => (
              <button
                key={drive.id}
                type="button"
                className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-muted/50"
                onClick={() =>
                  navigate({
                    to: "/drives/$driveId",
                    params: { driveId: drive.id },
                  })
                }
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: drive.color + "20" }}
                >
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: drive.color }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{drive.name}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {drive.memberCount}{" "}
                      {drive.memberCount === 1 ? "member" : "members"}
                    </span>
                  </div>
                </div>
                <span className="whitespace-nowrap text-xs text-muted-foreground">
                  {drive.timeAgo}
                </span>
              </button>
            ))}
          </div>
        )}
        <div className="mt-4 border-t pt-4">
          <Link
            to="/drives"
            className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            View all drives
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
