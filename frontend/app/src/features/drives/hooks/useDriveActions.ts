import { useState } from "react";
import { toast } from "sonner";
import { type ErrorHoundClientError } from "@/lib/errors";
import { useDeleteDrive } from "@/features/drives/queries";
import { useLeaveDrive } from "@/features/members/queries";
import type { DriveResponse } from "@/features/drives/types";

export function useDriveActions() {
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [driveToDelete, setDriveToDelete] = useState<DriveResponse | null>(null);
  const [driveToLeave, setDriveToLeave] = useState<DriveResponse | null>(null);

  const deleteDrive = useDeleteDrive();
  const leaveDrive = useLeaveDrive();

  const requestDeleteDrive = (drive: DriveResponse) => {
    setDriveToDelete(drive);
  };

  const confirmDeleteDrive = async () => {
    if (!driveToDelete) return;
    setActionInProgress(driveToDelete.id);
    try {
      await deleteDrive.mutateAsync(driveToDelete.id);
      toast.success(`"${driveToDelete.name}" deleted successfully`);
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to delete drive");
    } finally {
      setActionInProgress(null);
      setDriveToDelete(null);
    }
  };

  const cancelDeleteDrive = () => {
    setDriveToDelete(null);
  };

  const requestLeaveDrive = (drive: DriveResponse) => {
    setDriveToLeave(drive);
  };

  const confirmLeaveDrive = async () => {
    if (!driveToLeave) return;
    setActionInProgress(driveToLeave.id);
    try {
      await leaveDrive.mutateAsync(driveToLeave.id);
      toast.success(`Left "${driveToLeave.name}" successfully`);
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to leave drive");
    } finally {
      setActionInProgress(null);
      setDriveToLeave(null);
    }
  };

  const cancelLeaveDrive = () => {
    setDriveToLeave(null);
  };

  return {
    actionInProgress,
    driveToDelete,
    driveToLeave,
    requestDeleteDrive,
    confirmDeleteDrive,
    cancelDeleteDrive,
    requestLeaveDrive,
    confirmLeaveDrive,
    cancelLeaveDrive,
    deleteConfirmOpen: driveToDelete !== null,
    leaveConfirmOpen: driveToLeave !== null,
  };
}
