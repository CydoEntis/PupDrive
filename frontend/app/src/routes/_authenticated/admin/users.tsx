import { createFileRoute, redirect } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAuthStore } from "@/stores/auth.store";
import { useAdminUsers } from "@/features/admin/queries";
import { UserFilters } from "@/features/admin/components/UserFilters";
import { UsersTable } from "@/features/admin/components/UsersTable";
import { UserStatsCards } from "@/features/admin/components/UserStatsCards";
import { useUserActions } from "@/features/admin/hooks/useUserActions";
import { useUsersFilters } from "@/features/admin/hooks/useUsersFilters";
import { usersSearchSchema, type UsersSearch } from "@/features/admin/schemas";
import { Button, buttonVariants } from "@/components/ui/button";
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

export const Route = createFileRoute("/_authenticated/admin/users")({
  validateSearch: usersSearchSchema,
  beforeLoad: () => {
    const { user } = useAuthStore.getState();
    if (!user?.roles.includes("Admin")) {
      throw redirect({ to: "/" });
    }
  },
  component: AdminUsersPage,
});

function AdminUsersPage() {
  const { user: currentUser } = useAuthStore();
  const searchParams = Route.useSearch();
  const { actionInProgress, handleToggleAdmin, handleToggleLock, requestDeleteUser, confirmDeleteUser, cancelDeleteUser, deleteConfirmOpen } = useUserActions();
  const {
    search,
    roleFilter,
    statusFilter,
    verifiedFilter,
    page,
    queryParams,
    updateSearch,
    handleSort,
  } = useUsersFilters(searchParams, Route.fullPath);

  const { data, isLoading, error, isFetching } = useAdminUsers(queryParams);

  const users = data?.data ?? [];
  const pagination = data?.meta?.pagination;
  const stats = data?.meta?.stats;

  if (error) {
    return (
      <div className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="rounded-lg border bg-card py-8">
          <p className="text-center text-destructive">Failed to load users. Make sure you have admin permissions.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">User Management</h1>
        <p className="text-muted-foreground mt-2">Manage users, roles, and account status</p>
      </div>

      <UserStatsCards stats={stats} isLoading={isLoading} />

      <div className="rounded-lg border bg-card">
        <div className="px-4 py-4 sm:px-6">
          <h2 className="text-lg font-semibold">All Users</h2>
          <p className="text-sm text-muted-foreground">{pagination?.totalCount ?? 0} total users</p>
        </div>
        <div className="space-y-4 px-4 pb-4 sm:px-6 sm:pb-6">
          <UserFilters
            search={search}
            roleFilter={roleFilter}
            statusFilter={statusFilter}
            verifiedFilter={verifiedFilter}
            onSearchChange={(value) => updateSearch({ search: value, page: 1 })}
            onRoleChange={(value) => updateSearch({ role: value as UsersSearch["role"], page: 1 })}
            onStatusChange={(value) => updateSearch({ status: value as UsersSearch["status"], page: 1 })}
            onVerifiedChange={(value) => updateSearch({ verified: value as UsersSearch["verified"], page: 1 })}
          />

          <UsersTable
            users={users}
            currentUserId={currentUser?.id}
            isLoading={isLoading}
            isFetching={isFetching}
            actionInProgress={actionInProgress}
            onSort={handleSort}
            onToggleAdmin={handleToggleAdmin}
            onToggleLock={handleToggleLock}
            onDeleteUser={requestDeleteUser}
          />

          {pagination && pagination.totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Showing {(pagination.page - 1) * pagination.pageSize + 1} to{" "}
                {Math.min(pagination.page * pagination.pageSize, pagination.totalCount)} of {pagination.totalCount}{" "}
                users
              </p>
              <div className="flex items-center gap-2">
                {pagination.hasPreviousPage && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateSearch({ page: page - 1 })}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="hidden sm:inline">Previous</span>
                  </Button>
                )}
                <span className="text-sm">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                {pagination.hasNextPage && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateSearch({ page: page + 1 })}
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <AlertDialog open={deleteConfirmOpen} onOpenChange={(open) => !open && cancelDeleteUser()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this user? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteUser}
              className={buttonVariants({ variant: "destructive" })}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
