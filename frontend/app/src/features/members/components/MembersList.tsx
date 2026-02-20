import {
  MoreHorizontal,
  Mail,
  UserMinus,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { SearchInput } from "@/components/ui/search-input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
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
import type { MemberResponse, PaginatedMembersResponse } from "@/features/members/types";
import {
  getInitials,
  getDisplayName,
  formatRelativeTime,
  formatJoinedDate,
} from "@/features/members/utils";
import { DRIVE_ROLES } from "@/lib/constants";

interface MembersListProps {
  members: MemberResponse[];
  isLoading: boolean;
  canManage: boolean;
  currentUserId: string | undefined;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  actionInProgress: string | null;
  memberToRemove: MemberResponse | null;
  onSetMemberToRemove: (member: MemberResponse | null) => void;
  onChangeRole: (
    member: MemberResponse,
    newRole: typeof DRIVE_ROLES.MANAGER | typeof DRIVE_ROLES.MEMBER,
  ) => void;
  onConfirmRemove: () => void;
  meta: PaginatedMembersResponse["meta"] | undefined;
  page: number;
  onPageChange: (page: number) => void;
}

function getRoleBadgeVariant(
  role: string,
): "default" | "secondary" | "outline" {
  if (role === DRIVE_ROLES.OWNER) return "default";
  if (role === DRIVE_ROLES.MANAGER) return "secondary";
  return "outline";
}

export function MembersList({
  members,
  isLoading,
  canManage,
  currentUserId,
  searchTerm,
  onSearchChange,
  actionInProgress,
  memberToRemove,
  onSetMemberToRemove,
  onChangeRole,
  onConfirmRemove,
  meta,
  page,
  onPageChange,
}: MembersListProps) {
  return (
    <>
      <div className="rounded-lg border bg-card">
        <div className="px-4 py-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Members List</h2>
              <p className="text-sm text-muted-foreground">
                View and manage member access
              </p>
            </div>
            <SearchInput
              value={searchTerm}
              onSearch={onSearchChange}
              placeholder="Search members..."
              className="w-full sm:w-72"
            />
          </div>
        </div>
        <div className="px-4 pb-4 sm:px-6 sm:pb-6">
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 py-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
            </div>
          ) : members.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {searchTerm
                ? "No members match your search"
                : "No members found"}
            </p>
          ) : (
            <div className="divide-y">
              {members.map((member) => {
                const isCurrentUser = member.userId === currentUserId;
                const isOwner = member.role === DRIVE_ROLES.OWNER;
                const isProcessing = actionInProgress === member.userId;
                const showActions =
                  canManage && !isOwner && !isCurrentUser;

                return (
                  <div
                    key={member.id}
                    className={`flex items-center gap-3 py-4 sm:gap-4 ${isProcessing ? "opacity-50" : ""}`}
                  >
                    <Avatar className="h-8 w-8 shrink-0 sm:h-10 sm:w-10">
                      <AvatarImage src={member.avatarUrl ?? undefined} />
                      <AvatarFallback className="text-sm">
                        {getInitials(member)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium">
                          {getDisplayName(member)}
                        </p>
                        <Badge variant={getRoleBadgeVariant(member.role)}>
                          {member.role}
                        </Badge>
                        {isCurrentUser && (
                          <span className="text-xs text-muted-foreground">
                            (you)
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {member.email}
                        </span>
                        <span className="hidden sm:inline">&middot;</span>
                        <span className="hidden sm:inline">
                          {formatRelativeTime(member.lastAccessedAt)}
                        </span>
                      </div>
                    </div>

                    <div className="hidden shrink-0 text-right sm:block">
                      <p className="text-sm font-medium">
                        {member.fileCount} file
                        {member.fileCount !== 1 ? "s" : ""}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatJoinedDate(member.joinedAt)}
                      </p>
                    </div>

                    {showActions ? (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 shrink-0"
                            disabled={isProcessing}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() =>
                              onChangeRole(member, DRIVE_ROLES.MANAGER)
                            }
                            disabled={member.role === DRIVE_ROLES.MANAGER}
                          >
                            <ShieldCheck className="mr-2 h-4 w-4" />
                            Make Manager
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              onChangeRole(member, DRIVE_ROLES.MEMBER)
                            }
                            disabled={member.role === DRIVE_ROLES.MEMBER}
                          >
                            <UserCheck className="mr-2 h-4 w-4" />
                            Make Member
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => onSetMemberToRemove(member)}
                            className="text-destructive"
                          >
                            <UserMinus className="mr-2 h-4 w-4" />
                            Remove Member
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : (
                      <div className="w-8 shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {meta && meta.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between border-t pt-4">
              <p className="text-sm text-muted-foreground">
                Page {meta.page} of {meta.totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange(Math.max(1, page - 1))}
                  disabled={page <= 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange(page + 1)}
                  disabled={page >= meta.totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Remove Member Confirmation */}
      <AlertDialog
        open={!!memberToRemove}
        onOpenChange={(open) => !open && onSetMemberToRemove(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove {memberToRemove?.email} from this
              drive? They will lose access to all files in this drive.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                onConfirmRemove();
              }}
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
