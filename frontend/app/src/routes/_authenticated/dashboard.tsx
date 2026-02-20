import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDashboard } from "@/features/dashboard/hooks/useDashboard";
import { StatsCards } from "@/features/dashboard/components/StatsCards";
import { QuickActions } from "@/features/dashboard/components/QuickActions";
import { RecentDrives } from "@/features/dashboard/components/RecentDrives";
import { UpsertDriveModal } from "@/features/drives/components/UpsertDriveModal";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  const [createDriveOpen, setCreateDriveOpen] = useState(false);
  const dashboard = useDashboard();

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-muted-foreground">
            Welcome back! Here's what's happening with your storage.
          </p>
        </div>
        <Button onClick={() => setCreateDriveOpen(true)} className="w-full sm:w-fit">
          <Plus className="mr-2 h-4 w-4" />
          New Drive
        </Button>
      </div>

      {/* Stats Cards */}
      <StatsCards
        stats={dashboard.stats}
        isLoading={dashboard.isLoading}
        storageUsedFormatted={dashboard.storageUsedFormatted}
        storageLimitFormatted={dashboard.storageLimitFormatted}
        storagePct={dashboard.storagePct}
      />

      {/* Quick Actions + Recent Drives */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="lg:col-span-3">
          <QuickActions onCreateDrive={() => setCreateDriveOpen(true)} />
        </div>
        <div className="lg:col-span-4">
          <RecentDrives
            drives={dashboard.recentDrives}
            isLoading={dashboard.isLoading}
          />
        </div>
      </div>

      {/* Create Drive Modal */}
      <UpsertDriveModal
        open={createDriveOpen}
        onClose={() => setCreateDriveOpen(false)}
        drive={null}
      />
    </div>
  );
}
