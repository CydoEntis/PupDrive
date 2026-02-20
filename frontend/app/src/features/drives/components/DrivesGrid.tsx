import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { DriveCard } from "./DriveCard";
import type { DriveResponse } from "@/features/drives/types";

interface DrivesGridProps {
  drives: DriveResponse[];
  isLoading: boolean;
  isFetching: boolean;
  actionInProgress: string | null;
  onEdit: (drive: DriveResponse) => void;
  onDelete: (drive: DriveResponse) => void;
  onLeave: (drive: DriveResponse) => void;
}

export function DrivesGrid({
  drives,
  isLoading,
  isFetching,
  actionInProgress,
  onEdit,
  onDelete,
  onLeave,
}: DrivesGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <Skeleton className="h-4 w-32" />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-4">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
              <div className="mt-4 flex items-center justify-between border-t pt-4">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-6 w-6 rounded-full" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-3 w-16" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (drives.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <p className="text-center text-sm text-muted-foreground">
            No drives found
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div
      className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 ${
        isFetching && !isLoading ? "opacity-50 transition-opacity" : ""
      }`}
    >
      {drives.map((drive) => (
        <DriveCard
          key={drive.id}
          drive={drive}
          isProcessing={actionInProgress === drive.id}
          onEdit={onEdit}
          onDelete={onDelete}
          onLeave={onLeave}
        />
      ))}
    </div>
  );
}
