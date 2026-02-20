import { createFileRoute } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSessionManagement } from "@/features/sessions/hooks/useSessionManagement";
import { SessionList } from "@/features/sessions/components/SessionList";
import { SessionsSkeleton } from "@/features/sessions/components/SessionsSkeleton";
import { RevokeSessionDialog } from "@/features/sessions/components/RevokeSessionDialog";

export const Route = createFileRoute("/_authenticated/settings/sessions")({
  component: SessionsPage,
});

function SessionsPage() {
  const {
    sessions,
    isLoading,
    error,
    handleRevokeOtherSessions,
    requestRevokeSession,
    confirmRevokeSession,
    cancelRevokeSession,
    revokeConfirmOpen,
    isRevokingOthers,
    isRevokingSession,
    otherSessionCount,
  } = useSessionManagement();

  return (
    <div className="px-4 py-6 sm:px-6 sm:py-8 max-w-4xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Session Management</h1>
          <p className="text-muted-foreground mt-2">View and manage your active sessions across devices.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={handleRevokeOtherSessions}
          disabled={isRevokingOthers || otherSessionCount === 0}
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${isRevokingOthers ? "animate-spin" : ""}`} />
          {isRevokingOthers ? "Revoking..." : "Revoke All Others"}
        </Button>
      </div>

      {isLoading && <SessionsSkeleton />}

      {error && (
        <div className="rounded-lg border bg-card py-8">
          <p className="text-center text-destructive">
            Failed to load sessions. Please try again later.
          </p>
        </div>
      )}

      {sessions && (
        <SessionList
          sessions={sessions}
          onRevoke={requestRevokeSession}
          isRevoking={isRevokingSession}
        />
      )}

      <RevokeSessionDialog
        open={revokeConfirmOpen}
        onCancel={cancelRevokeSession}
        onConfirm={confirmRevokeSession}
      />
    </div>
  );
}
