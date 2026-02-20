import { useState } from "react";
import { Loader2, UserMinus, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth.store";
import { useMembers, useChangeRole, useRemoveMember } from "@/features/members/queries";
import type { MemberResponse } from "@/features/members/types";
import { type ErrorHoundClientError } from "@/lib/errors";
import { DRIVE_ROLES } from "@/lib/constants";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

interface MembersModalProps {
  open: boolean;
  onClose: () => void;
  driveId: string;
  currentUserRole: string;
}

export function MembersModal({ open, onClose, driveId, currentUserRole }: MembersModalProps) {
  const { user } = useAuthStore();
  const { data, isLoading } = useMembers(driveId);
  const changeRole = useChangeRole();
  const removeMember = useRemoveMember();
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [memberToRemove, setMemberToRemove] = useState<MemberResponse | null>(null);

  const canManage = currentUserRole === DRIVE_ROLES.OWNER || currentUserRole === DRIVE_ROLES.MANAGER;
  const members = data?.data ?? [];

  const handleChangeRole = async (member: MemberResponse, newRole: typeof DRIVE_ROLES.MANAGER | typeof DRIVE_ROLES.MEMBER) => {
    setActionInProgress(member.userId);
    try {
      await changeRole.mutateAsync({
        driveId,
        userId: member.userId,
        request: { role: newRole },
      });
      toast.success(`Role changed to ${newRole}`);
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to change role");
    } finally {
      setActionInProgress(null);
    }
  };

  const confirmRemoveMember = async () => {
    if (!memberToRemove) return;
    setActionInProgress(memberToRemove.userId);
    try {
      await removeMember.mutateAsync({ driveId, userId: memberToRemove.userId });
      toast.success("Member removed");
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to remove member");
    } finally {
      setActionInProgress(null);
      setMemberToRemove(null);
    }
  };

  const getInitials = (member: MemberResponse) => {
    if (member.firstName || member.lastName) {
      return `${member.firstName?.[0] ?? ""}${member.lastName?.[0] ?? ""}`.toUpperCase();
    }
    return member.email[0].toUpperCase();
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Members</DialogTitle>
            <DialogDescription>{members.length} member{members.length !== 1 ? "s" : ""}</DialogDescription>
          </DialogHeader>

          <div className="space-y-3 max-h-80 overflow-y-auto">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              members.map((member) => {
                const isCurrentUser = member.userId === user?.id;
                const isOwner = member.role === DRIVE_ROLES.OWNER;
                const isProcessing = actionInProgress === member.userId;

                return (
                  <div key={member.id} className="flex items-center justify-between gap-3 py-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarImage src={member.avatarUrl ?? undefined} />
                        <AvatarFallback className="text-xs">{getInitials(member)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {member.firstName || member.lastName
                            ? `${member.firstName ?? ""} ${member.lastName ?? ""}`.trim()
                            : member.email}
                          {isCurrentUser && <span className="text-muted-foreground ml-1">(you)</span>}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {canManage && !isOwner && !isCurrentUser ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" disabled={isProcessing} className="gap-1">
                              {isProcessing ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <>
                                  <Badge variant={member.role === DRIVE_ROLES.MANAGER ? "secondary" : "outline"} className="text-xs">
                                    {member.role}
                                  </Badge>
                                  <ChevronDown className="h-3 w-3" />
                                </>
                              )}
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleChangeRole(member, DRIVE_ROLES.MANAGER)}
                              disabled={member.role === DRIVE_ROLES.MANAGER}
                            >
                              Manager
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleChangeRole(member, DRIVE_ROLES.MEMBER)}
                              disabled={member.role === DRIVE_ROLES.MEMBER}
                            >
                              Member
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => setMemberToRemove(member)}
                              className="text-destructive"
                            >
                              <UserMinus className="mr-2 h-4 w-4" />
                              Remove
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : (
                        <Badge variant={isOwner ? "default" : member.role === DRIVE_ROLES.MANAGER ? "secondary" : "outline"}>
                          {member.role}
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!memberToRemove} onOpenChange={(open) => !open && setMemberToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove {memberToRemove?.email} from this drive?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRemoveMember}
              className={buttonVariants({ variant: "destructive" })}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
