import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { DriveOverviewStats } from "@/features/drives/components/DriveOverviewStats";
import { DrivesGrid } from "@/features/drives/components/DrivesGrid";
import { DriveFilters } from "@/features/drives/components/DriveFilters";
import { UpsertDriveModal } from "@/features/drives/components/UpsertDriveModal";
import { useDrivesPage } from "@/features/drives/hooks/useDrivesPage";
import { drivesSearchSchema } from "@/features/drives/schemas";
import type { DriveResponse, GetDrivesParams } from "@/features/drives/types";
import type { SortOrder } from "@/lib/constants";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authenticated/drives/")({
  validateSearch: drivesSearchSchema,
  component: DrivesPage,
});

function DrivesPage() {
  const searchParams = Route.useSearch();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDrive, setEditingDrive] = useState<DriveResponse | null>(null);

  const {
    drives,
    pagination,
    isLoading,
    isFetching,
    stats,
    search,
    sortBy,
    sortOrder,
    page,
    updateSearch,
    actionInProgress,
    requestDeleteDrive,
    confirmDeleteDrive,
    cancelDeleteDrive,
    deleteConfirmOpen,
    requestLeaveDrive,
    confirmLeaveDrive,
    cancelLeaveDrive,
    leaveConfirmOpen,
  } = useDrivesPage(searchParams, Route.fullPath);

  const handleEdit = (drive: DriveResponse) => {
    setEditingDrive(drive);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingDrive(null);
  };

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Drives</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage and organize your shared drives
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="w-full sm:w-fit">
          <Plus className="mr-2 h-4 w-4" />
          Create Drive
        </Button>
      </div>

      <DriveOverviewStats stats={stats} />

      <DriveFilters
        search={search}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSearchChange={(value) => updateSearch({ search: value, page: 1 })}
        onSortChange={(newSortBy, newSortOrder) =>
          updateSearch({
            sortBy: newSortBy as GetDrivesParams["sortBy"],
            sortOrder: newSortOrder as SortOrder,
            page: 1,
          })
        }
      />

      <DrivesGrid
        drives={drives}
        isLoading={isLoading}
        isFetching={isFetching}
        actionInProgress={actionInProgress}
        onEdit={handleEdit}
        onDelete={requestDeleteDrive}
        onLeave={requestLeaveDrive}
      />

      {pagination && pagination.totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            Showing{" "}
            {(pagination.page - 1) * pagination.pageSize + 1} to{" "}
            {Math.min(
              pagination.page * pagination.pageSize,
              pagination.totalCount,
            )}{" "}
            of {pagination.totalCount} drives
          </p>
          <div className="flex items-center gap-2">
            {pagination.hasPreviousPage && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateSearch({ page: page - 1 })}
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Previous</span>
              </Button>
            )}
            <span className="text-sm">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            {pagination.hasNextPage && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateSearch({ page: page + 1 })}
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      )}

      <UpsertDriveModal
        open={modalOpen}
        onClose={handleCloseModal}
        drive={editingDrive}
      />

      <AlertDialog
        open={deleteConfirmOpen}
        onOpenChange={(open) => !open && cancelDeleteDrive()}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Drive</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this drive? All files and folders
              will be permanently removed. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteDrive}
              className={buttonVariants({ variant: "destructive" })}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={leaveConfirmOpen}
        onOpenChange={(open) => !open && cancelLeaveDrive()}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Leave Drive</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to leave this drive? You will lose access to
              all files and folders in it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmLeaveDrive}
              className={buttonVariants({ variant: "destructive" })}
            >
              Leave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
