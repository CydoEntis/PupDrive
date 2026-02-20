import { useState } from "react";
import { useParams, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMembersPage } from "@/features/members/hooks/useMembersPage";
import { MemberStatsCards } from "./MemberStatsCards";
import { MembersList } from "./MembersList";
import { PendingInvitations } from "./PendingInvitations";
import { SendInviteModal } from "@/features/invites/components/SendInviteModal";

export function DriveMembersPage() {
  const { driveId } = useParams({
    from: "/_authenticated/drives/$driveId/members",
  });
  const navigate = useNavigate();
  const [inviteOpen, setInviteOpen] = useState(false);

  const {
    drive,
    user,
    members,
    meta,
    membersLoading,
    invites,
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
  } = useMembersPage(driveId);

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="mt-0.5 shrink-0"
            onClick={() =>
              navigate({
                to: "/drives/$driveId",
                params: { driveId },
              })
            }
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Drive Members
            </h1>
            <p className="mt-1 text-muted-foreground">
              {drive ? (
                `Manage access and permissions for ${drive.name}`
              ) : (
                <Skeleton className="inline-block h-4 w-48" />
              )}
            </p>
          </div>
        </div>
        {canManage && (
          <Button onClick={() => setInviteOpen(true)}>
            <Sparkles className="mr-2 h-4 w-4" />
            Invite Members
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <MemberStatsCards stats={stats} />

      {/* Members List */}
      <MembersList
        members={members}
        isLoading={membersLoading}
        canManage={canManage}
        currentUserId={user?.id}
        searchTerm={searchTerm}
        onSearchChange={(term) => {
          setSearchTerm(term);
          setPage(1);
        }}
        actionInProgress={actionInProgress}
        memberToRemove={memberToRemove}
        onSetMemberToRemove={setMemberToRemove}
        onChangeRole={handleChangeRole}
        onConfirmRemove={confirmRemoveMember}
        meta={meta}
        page={page}
        onPageChange={setPage}
      />

      {/* Pending Invitations (Owner/Manager only) */}
      {canManage && (
        <PendingInvitations
          driveId={driveId}
          invites={invites}
          isLoading={invitesLoading}
        />
      )}

      {/* Invite Modal */}
      <SendInviteModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        driveId={driveId}
      />
    </div>
  );
}
