import { useState } from "react";
import { toast } from "sonner";
import { ErrorCodes, type ErrorHoundClientError } from "@/lib/errors";
import { useRevokeOtherSessions, useRevokeSession, useSessions } from "@/features/sessions/queries";

export function useSessionManagement() {
  const { data: sessions, isLoading, error } = useSessions();
  const revokeOtherSessions = useRevokeOtherSessions();
  const revokeSession = useRevokeSession();
  const [sessionToRevoke, setSessionToRevoke] = useState<string | null>(null);

  const handleRevokeOtherSessions = async () => {
    try {
      await revokeOtherSessions.mutateAsync();
      toast.success("All other sessions have been logged out successfully");
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to logout other sessions. Please try again.");
    }
  };

  const requestRevokeSession = (sessionId: string) => {
    setSessionToRevoke(sessionId);
  };

  const confirmRevokeSession = async () => {
    if (!sessionToRevoke) return;

    try {
      await revokeSession.mutateAsync(sessionToRevoke);
      toast.success("Session revoked successfully");
    } catch (error) {
      const ehError = error as ErrorHoundClientError;

      if (ehError.code === ErrorCodes.SESSION_NOT_FOUND) {
        toast.error("This session no longer exists. It may have already been revoked.");
        return;
      }
      if (ehError.code === ErrorCodes.SESSION_FORBIDDEN) {
        toast.error("You do not have permission to revoke this session.");
        return;
      }

      toast.error(ehError.message || "Failed to revoke session. Please try again.");
    } finally {
      setSessionToRevoke(null);
    }
  };

  const cancelRevokeSession = () => {
    setSessionToRevoke(null);
  };

  const otherSessionCount = sessions?.filter((s) => !s.isCurrentSession).length ?? 0;

  return {
    sessions,
    isLoading,
    error,
    handleRevokeOtherSessions,
    requestRevokeSession,
    confirmRevokeSession,
    cancelRevokeSession,
    revokeConfirmOpen: sessionToRevoke !== null,
    isRevokingOthers: revokeOtherSessions.isPending,
    isRevokingSession: revokeSession.isPending,
    otherSessionCount,
  };
}
