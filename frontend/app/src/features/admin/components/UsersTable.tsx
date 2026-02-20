import { useState } from "react";
import {
  Loader2,
  Lock,
  Unlock,
  Shield,
  ShieldOff,
  ArrowUpDown,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import type { AdminUser, GetUsersParams } from "../types";
import { SORT_FIELDS, USER_ROLES } from "@/lib/constants";

interface UsersTableProps {
  users: AdminUser[];
  currentUserId: string | undefined;
  isLoading: boolean;
  isFetching: boolean;
  actionInProgress: string | null;
  onSort: (column: GetUsersParams["sortBy"]) => void;
  onToggleAdmin: (userId: string, currentRoles: string[]) => void;
  onToggleLock: (userId: string, isLocked: boolean) => void;
  onDeleteUser: (userId: string) => void;
}

export function UsersTable({
  users,
  currentUserId,
  isLoading,
  isFetching,
  actionInProgress,
  onSort,
  onToggleAdmin,
  onToggleLock,
  onDeleteUser,
}: UsersTableProps) {
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [sheetSide, setSheetSide] = useState<"bottom" | "right">("bottom");

  function handleRowClick(user: AdminUser) {
    if (window.innerWidth >= 1024) return;
    setSheetSide(window.innerWidth >= 640 ? "right" : "bottom");
    setSelectedUser(user);
  }

  return (
    <>
      <div className={isFetching && !isLoading ? "opacity-50 transition-opacity" : ""}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => onSort(SORT_FIELDS.EMAIL)}>
                  User
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="hidden sm:table-cell">
                <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => onSort(SORT_FIELDS.FIRST_NAME)}>
                  Name
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="hidden lg:table-cell">Roles</TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => onSort(SORT_FIELDS.IS_LOCKED)}>
                  Status
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="text-right hidden lg:table-cell">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="hidden lg:table-cell"><Skeleton className="h-5 w-14 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-14 rounded-full" /></TableCell>
                  <TableCell className="text-right hidden lg:table-cell"><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No users found
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => {
                const isCurrentUser = user.id === currentUserId;
                const isProcessing = actionInProgress === user.id;

                return (
                  <TableRow
                    key={user.id}
                    className="lg:cursor-default cursor-pointer"
                    onClick={() => handleRowClick(user)}
                  >
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium truncate max-w-50">{user.email}</span>
                        {user.isEmailVerified ? (
                          <span className="text-xs text-green-600 dark:text-green-400">Verified</span>
                        ) : (
                          <span className="text-xs text-yellow-600 dark:text-yellow-400">Unverified</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {user.firstName || user.lastName
                        ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
                        : <span className="text-muted-foreground">Not set</span>}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {user.roles.length > 0 ? (
                          user.roles.map((role) => (
                            <Badge key={role} variant={role === USER_ROLES.ADMIN ? "default" : "secondary"}>
                              {role}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-muted-foreground text-sm">No roles</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {user.isLocked ? (
                        <Badge variant="destructive">Locked</Badge>
                      ) : (
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          Active
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right hidden lg:table-cell">
                      {isCurrentUser ? (
                        <span className="text-sm text-muted-foreground">(You)</span>
                      ) : (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" disabled={isProcessing}>
                              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : "Actions"}
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onToggleAdmin(user.id, user.roles)}>
                              {user.roles.includes(USER_ROLES.ADMIN) ? (
                                <>
                                  <ShieldOff className="mr-2 h-4 w-4" />
                                  Remove Admin
                                </>
                              ) : (
                                <>
                                  <Shield className="mr-2 h-4 w-4" />
                                  Make Admin
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => onToggleLock(user.id, user.isLocked)}
                              className={user.isLocked ? "text-green-600" : "text-destructive"}
                            >
                              {user.isLocked ? (
                                <>
                                  <Unlock className="mr-2 h-4 w-4" />
                                  Unlock User
                                </>
                              ) : (
                                <>
                                  <Lock className="mr-2 h-4 w-4" />
                                  Lock User
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => onDeleteUser(user.id)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete User
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Sheet open={!!selectedUser} onOpenChange={(open) => !open && setSelectedUser(null)}>
        <SheetContent side={sheetSide}>
          {selectedUser && (
            <>
              <SheetHeader>
                <SheetTitle>{selectedUser.email}</SheetTitle>
                <SheetDescription>
                  {selectedUser.isEmailVerified ? "Verified account" : "Unverified account"}
                </SheetDescription>
              </SheetHeader>
              <div className="px-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Name</p>
                    <p className="font-medium">
                      {selectedUser.firstName || selectedUser.lastName
                        ? `${selectedUser.firstName ?? ""} ${selectedUser.lastName ?? ""}`.trim()
                        : "Not set"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <div className="mt-1">
                      {selectedUser.isLocked ? (
                        <Badge variant="destructive">Locked</Badge>
                      ) : (
                        <Badge variant="outline" className="text-green-600 border-green-600">Active</Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Roles</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedUser.roles.length > 0 ? (
                      selectedUser.roles.map((role) => (
                        <Badge key={role} variant={role === USER_ROLES.ADMIN ? "default" : "secondary"}>
                          {role}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-muted-foreground text-sm">No roles</span>
                    )}
                  </div>
                </div>
              </div>
              {selectedUser.id !== currentUserId && (
                <SheetFooter>
                  {actionInProgress === selectedUser.id ? (
                    <div className="flex justify-center py-2">
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 w-full">
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          onToggleAdmin(selectedUser.id, selectedUser.roles);
                          setSelectedUser(null);
                        }}
                      >
                        {selectedUser.roles.includes(USER_ROLES.ADMIN) ? (
                          <><ShieldOff className="mr-2 h-4 w-4" /> Remove Admin</>
                        ) : (
                          <><Shield className="mr-2 h-4 w-4" /> Make Admin</>
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        className={`w-full ${selectedUser.isLocked ? "text-green-600" : "text-destructive"}`}
                        onClick={() => {
                          onToggleLock(selectedUser.id, selectedUser.isLocked);
                          setSelectedUser(null);
                        }}
                      >
                        {selectedUser.isLocked ? (
                          <><Unlock className="mr-2 h-4 w-4" /> Unlock User</>
                        ) : (
                          <><Lock className="mr-2 h-4 w-4" /> Lock User</>
                        )}
                      </Button>
                      <Button
                        variant="destructive"
                        className="w-full"
                        onClick={() => {
                          onDeleteUser(selectedUser.id);
                          setSelectedUser(null);
                        }}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete User
                      </Button>
                    </div>
                  )}
                </SheetFooter>
              )}
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
