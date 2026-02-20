import { useState } from "react";
import { toast } from "sonner";
import { isRateLimitError, ErrorCodes, type ErrorHoundClientError } from "@/lib/errors";
import {
  useUpdateUserRoles,
  useLockUser,
  useUnlockUser,
  useDeleteUser,
} from "@/features/admin/queries";

export function useUserActions() {
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  const updateRoles = useUpdateUserRoles();
  const lockUser = useLockUser();
  const unlockUser = useUnlockUser();
  const deleteUser = useDeleteUser();

  const handleToggleAdmin = async (userId: string, currentRoles: string[]) => {
    setActionInProgress(userId);
    const isAdmin = currentRoles.includes("Admin");
    const newRoles = isAdmin ? currentRoles.filter((r) => r !== "Admin") : [...currentRoles, "Admin"];

    try {
      await updateRoles.mutateAsync({ userId, roles: newRoles });
      toast.success(isAdmin ? "Admin role removed" : "Admin role granted");
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      if (isRateLimitError(ehError)) {
        toast.error(ehError.message || "Too many attempts. Please try again later.");
      } else if (ehError.code === ErrorCodes.NOT_FOUND) {
        toast.error("User no longer exists.");
      } else {
        toast.error(ehError.message || "Failed to update roles");
      }
    } finally {
      setActionInProgress(null);
    }
  };

  const handleToggleLock = async (userId: string, isLocked: boolean) => {
    setActionInProgress(userId);
    try {
      if (isLocked) {
        await unlockUser.mutateAsync(userId);
        toast.success("User unlocked");
      } else {
        await lockUser.mutateAsync(userId);
        toast.success("User locked");
      }
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      if (isRateLimitError(ehError)) {
        toast.error(ehError.message || "Too many attempts. Please try again later.");
      } else if (ehError.code === ErrorCodes.NOT_FOUND) {
        toast.error("User no longer exists.");
      } else {
        toast.error(ehError.message || "Failed to update user");
      }
    } finally {
      setActionInProgress(null);
    }
  };

  const requestDeleteUser = (userId: string) => {
    setUserToDelete(userId);
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    setActionInProgress(userToDelete);
    try {
      await deleteUser.mutateAsync(userToDelete);
      toast.success("User deleted successfully");
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      if (ehError.code === ErrorCodes.BAD_REQUEST) {
        toast.error(ehError.message || "Cannot perform this action.");
      } else if (ehError.code === ErrorCodes.NOT_FOUND) {
        toast.error("User no longer exists.");
      } else if (isRateLimitError(ehError)) {
        toast.error(ehError.message || "Too many attempts. Please try again later.");
      } else {
        toast.error(ehError.message || "Failed to delete user");
      }
    } finally {
      setActionInProgress(null);
      setUserToDelete(null);
    }
  };

  const cancelDeleteUser = () => {
    setUserToDelete(null);
  };

  return {
    actionInProgress,
    handleToggleAdmin,
    handleToggleLock,
    requestDeleteUser,
    confirmDeleteUser,
    cancelDeleteUser,
    deleteConfirmOpen: userToDelete !== null,
  };
}
