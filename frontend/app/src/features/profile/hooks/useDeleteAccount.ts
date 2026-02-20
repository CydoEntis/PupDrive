import { useState } from "react";
import { toast } from "sonner";
import { type ErrorHoundClientError } from "@/lib/errors";
import { useDeleteAccount as useDeleteAccountMutation } from "@/features/profile/queries";

export function useDeleteAccount() {
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const deleteAccount = useDeleteAccountMutation();

  const handleDelete = async () => {
    if (confirmText !== "DELETE") return;

    try {
      await deleteAccount.mutateAsync();
      toast.success("Account deleted successfully");
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to delete account");
    }
  };

  const cancelDelete = () => {
    setShowConfirm(false);
    setConfirmText("");
  };

  return {
    showConfirm,
    setShowConfirm,
    confirmText,
    setConfirmText,
    handleDelete,
    cancelDelete,
    isDeleting: deleteAccount.isPending,
    canDelete: confirmText === "DELETE",
  };
}
