import { useState } from "react";
import { RefreshCw, X, Loader2, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { useCancelInvite, useResendInvite } from "@/features/invites/queries";
import type { DriveInviteResponse } from "@/features/invites/types";
import { formatRelativeTime } from "@/features/members/utils";
import { type ErrorHoundClientError } from "@/lib/errors";

interface PendingInvitationsProps {
  driveId: string;
  invites: DriveInviteResponse[];
  isLoading: boolean;
}

export function PendingInvitations({
  driveId,
  invites,
  isLoading,
}: PendingInvitationsProps) {
  const cancelInvite = useCancelInvite();
  const resendInvite = useResendInvite();
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [inviteToCancel, setInviteToCancel] =
    useState<DriveInviteResponse | null>(null);

  const handleResend = async (invite: DriveInviteResponse) => {
    setActionInProgress(invite.id);
    try {
      await resendInvite.mutateAsync({ driveId, inviteId: invite.id });
      toast.success(`Invite resent to ${invite.invitedUserEmail}`);
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to resend invite");
    } finally {
      setActionInProgress(null);
    }
  };

  const handleCancel = async () => {
    if (!inviteToCancel) return;
    setActionInProgress(inviteToCancel.id);
    try {
      await cancelInvite.mutateAsync({ driveId, inviteId: inviteToCancel.id });
      toast.success("Invite cancelled");
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to cancel invite");
    } finally {
      setActionInProgress(null);
      setInviteToCancel(null);
    }
  };

  const getEmailInitials = (email: string): string => {
    const parts = email.split("@")[0].split(".");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return email.substring(0, 2).toUpperCase();
  };

  return (
    <>
      <div className="rounded-lg border bg-card">
        <div className="px-4 py-4 sm:px-6">
          <h2 className="text-lg font-semibold">Pending Invitations</h2>
          <p className="text-sm text-muted-foreground">
            Members who have been invited but have not yet joined
          </p>
        </div>
        <div className="px-4 pb-4 sm:px-6 sm:pb-6">
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 py-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                  <Skeleton className="h-8 w-20" />
                </div>
              ))}
            </div>
          ) : invites.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No pending invitations
            </p>
          ) : (
            <div className="divide-y">
              {invites.map((invite) => {
                const isProcessing = actionInProgress === invite.id;

                return (
                  <div
                    key={invite.id}
                    className={`flex items-center gap-4 py-4 ${isProcessing ? "opacity-50" : ""}`}
                  >
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarFallback className="text-sm">
                        {getEmailInitials(invite.invitedUserEmail)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {invite.invitedUserEmail}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Invited {formatRelativeTime(invite.createdAt)} &middot;{" "}
                        {invite.role}
                      </p>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" disabled={isProcessing}>
                          {isProcessing ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <MoreHorizontal className="h-4 w-4" />
                          )}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleResend(invite)}>
                          <RefreshCw className="mr-2 h-4 w-4" />
                          Resend Invite
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setInviteToCancel(invite)}
                          className="text-destructive"
                        >
                          <X className="mr-2 h-4 w-4" />
                          Cancel Invite
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Cancel Invite Confirmation */}
      <AlertDialog
        open={!!inviteToCancel}
        onOpenChange={(open) => !open && setInviteToCancel(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Invitation</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel the invitation to{" "}
              {inviteToCancel?.invitedUserEmail}? They will no longer be able to
              join this drive with this link.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Invitation</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleCancel();
              }}
              className={buttonVariants({ variant: "destructive" })}
            >
              Cancel Invitation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
