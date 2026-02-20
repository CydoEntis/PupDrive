import { useState } from "react";
import { toast } from "sonner";
import { useMembers, useChangeRole, useRemoveMember } from "@/features/members/queries";
import { useDriveInvites } from "@/features/invites/queries";
import { useDriveDetails } from "@/features/drives/queries";
import { useAuthStore } from "@/stores/auth.store";
import type { MemberResponse } from "@/features/members/types";
import { type ErrorHoundClientError } from "@/lib/errors";
import { DRIVE_ROLES } from "@/lib/constants";

export function useMembersPage(driveId: string) {
  const { user } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [memberToRemove, setMemberToRemove] = useState<MemberResponse | null>(null);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);

  const { data: drive } = useDriveDetails(driveId);
  const { data: membersData, isLoading: membersLoading } = useMembers(
    driveId,
    page,
    20,
    searchTerm || undefined,
  );
  // Fetch all members for accurate stats (large page size)
  const { data: allMembersData } = useMembers(driveId, 1, 200);
  const { data: invites, isLoading: invitesLoading } = useDriveInvites(driveId);

  const changeRole = useChangeRole();
  const removeMember = useRemoveMember();

  const members = membersData?.data ?? [];
  const meta = membersData?.meta;
  const allMembers = allMembersData?.data ?? [];

  const canManage =
    drive?.currentUserRole === DRIVE_ROLES.OWNER ||
    drive?.currentUserRole === DRIVE_ROLES.MANAGER;

  // Compute stats from all members
  const stats = {
    total: allMembersData?.meta?.totalCount ?? allMembers.length,
    owners: allMembers.filter((m) => m.role === DRIVE_ROLES.OWNER).length,
    managers: allMembers.filter((m) => m.role === DRIVE_ROLES.MANAGER).length,
    members: allMembers.filter((m) => m.role === DRIVE_ROLES.MEMBER).length,
  };

  const handleChangeRole = async (
    member: MemberResponse,
    newRole: typeof DRIVE_ROLES.MANAGER | typeof DRIVE_ROLES.MEMBER,
  ) => {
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
      await removeMember.mutateAsync({
        driveId,
        userId: memberToRemove.userId,
      });
      toast.success("Member removed");
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to remove member");
    } finally {
      setActionInProgress(null);
      setMemberToRemove(null);
    }
  };

  return {
    drive,
    user,
    members,
    meta,
    membersLoading,
    invites: invites ?? [],
    invitesLoading,
    canManage,
    stats,
    searchTerm,
    setSearchTerm,
    page,
    setPage,
    actionInProgress,
    memberToRemove,
    setMemberToRemove,
    handleChangeRole,
    confirmRemoveMember,
  };
}
