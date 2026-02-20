import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Loader2,
  ArrowUpDown,
  Trash2,
  Pencil,
  LogOut,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import type { DriveResponse, GetDrivesParams } from "@/features/drives/types";
import { DRIVE_ROLES, SORT_FIELDS } from "@/lib/constants";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function storagePercent(used: number, allocated: number): number {
  if (allocated === 0) return 0;
  return Math.min(Math.round((used / allocated) * 100), 100);
}

interface DrivesTableProps {
  drives: DriveResponse[];
  isLoading: boolean;
  isFetching: boolean;
  actionInProgress: string | null;
  onSort: (column: GetDrivesParams["sortBy"]) => void;
  onEdit: (drive: DriveResponse) => void;
  onDelete: (drive: DriveResponse) => void;
  onLeave: (drive: DriveResponse) => void;
}

export function DrivesTable({
  drives,
  isLoading,
  isFetching,
  actionInProgress,
  onSort,
  onEdit,
  onDelete,
  onLeave,
}: DrivesTableProps) {
  const navigate = useNavigate();
  const [selectedDrive, setSelectedDrive] = useState<DriveResponse | null>(null);
  const [sheetSide, setSheetSide] = useState<"bottom" | "right">("bottom");

  function handleRowClick(drive: DriveResponse) {
    if (window.innerWidth >= 1024) {
      navigate({ to: "/drives/$driveId", params: { driveId: drive.id } });
      return;
    }
    setSheetSide(window.innerWidth >= 640 ? "right" : "bottom");
    setSelectedDrive(drive);
  }

  const roleBadgeVariant = (role: string) => {
    switch (role) {
      case DRIVE_ROLES.OWNER:
        return "default" as const;
      case DRIVE_ROLES.MANAGER:
        return "secondary" as const;
      default:
        return "outline" as const;
    }
  };

  return (
    <>
      <div className={isFetching && !isLoading ? "opacity-50 transition-opacity" : ""}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => onSort(SORT_FIELDS.NAME)}>
                  Name
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="hidden sm:table-cell">Owner</TableHead>
              <TableHead className="hidden md:table-cell">
                <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => onSort(SORT_FIELDS.STORAGE_USED)}>
                  Storage
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="hidden lg:table-cell">Role</TableHead>
              <TableHead className="hidden lg:table-cell">
                <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => onSort(SORT_FIELDS.CREATED_AT)}>
                  Created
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
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-4 w-4 rounded-full" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-28" /></TableCell>
                  <TableCell className="hidden lg:table-cell"><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                  <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell className="text-right hidden lg:table-cell"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : drives.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No drives found
                </TableCell>
              </TableRow>
            ) : (
              drives.map((drive) => {
                const isProcessing = actionInProgress === drive.id;
                const pct = storagePercent(drive.usedStorageBytes, drive.allocatedStorageBytes);

                return (
                  <TableRow
                    key={drive.id}
                    className="cursor-pointer"
                    onClick={() => handleRowClick(drive)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full shrink-0"
                          style={{ backgroundColor: drive.color }}
                        />
                        <span className="font-medium truncate max-w-48">{drive.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <span className="text-sm text-muted-foreground">{drive.ownerName}</span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{formatBytes(drive.usedStorageBytes)} / {formatBytes(drive.allocatedStorageBytes)}</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: pct > 90 ? "#ef4444" : pct > 70 ? "#f59e0b" : drive.color,
                            }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <Badge variant={roleBadgeVariant(drive.currentUserRole)}>
                        {drive.currentUserRole}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <span className="text-sm text-muted-foreground">
                        {new Date(drive.createdAt).toLocaleDateString()}
                      </span>
                    </TableCell>
                    <TableCell className="text-right hidden lg:table-cell" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isProcessing}>
                            {isProcessing ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <MoreHorizontal className="h-4 w-4" />
                            )}
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {(drive.currentUserRole === DRIVE_ROLES.OWNER || drive.currentUserRole === DRIVE_ROLES.MANAGER) && (
                            <DropdownMenuItem onClick={() => onEdit(drive)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                          )}
                          {drive.currentUserRole === DRIVE_ROLES.OWNER ? (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => onDelete(drive)}
                                className="text-destructive"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </>
                          ) : (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => onLeave(drive)}
                                className="text-destructive"
                              >
                                <LogOut className="mr-2 h-4 w-4" />
                                Leave
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Sheet open={!!selectedDrive} onOpenChange={(open) => !open && setSelectedDrive(null)}>
        <SheetContent side={sheetSide}>
          {selectedDrive && (
            <>
              <SheetHeader>
                <SheetTitle>
                  <div className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: selectedDrive.color }}
                    />
                    {selectedDrive.name}
                  </div>
                </SheetTitle>
                <SheetDescription>
                  Owned by {selectedDrive.ownerName} &middot; {selectedDrive.memberCount} member{selectedDrive.memberCount !== 1 ? "s" : ""}
                </SheetDescription>
              </SheetHeader>
              <div className="px-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Your Role</p>
                    <Badge variant={roleBadgeVariant(selectedDrive.currentUserRole)} className="mt-1">
                      {selectedDrive.currentUserRole}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Created</p>
                    <p className="font-medium text-sm mt-1">
                      {new Date(selectedDrive.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Storage</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                    <span>{formatBytes(selectedDrive.usedStorageBytes)} / {formatBytes(selectedDrive.allocatedStorageBytes)}</span>
                    <span>{storagePercent(selectedDrive.usedStorageBytes, selectedDrive.allocatedStorageBytes)}%</span>
                  </div>
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${storagePercent(selectedDrive.usedStorageBytes, selectedDrive.allocatedStorageBytes)}%`,
                        backgroundColor: selectedDrive.color,
                      }}
                    />
                  </div>
                </div>
              </div>
              <SheetFooter>
                <div className="flex flex-col gap-2 w-full">
                  <Button
                    className="w-full"
                    onClick={() => {
                      setSelectedDrive(null);
                      navigate({ to: "/drives/$driveId", params: { driveId: selectedDrive.id } });
                    }}
                  >
                    Open Drive
                  </Button>
                  {(selectedDrive.currentUserRole === DRIVE_ROLES.OWNER || selectedDrive.currentUserRole === DRIVE_ROLES.MANAGER) && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        onEdit(selectedDrive);
                        setSelectedDrive(null);
                      }}
                    >
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                  )}
                  {selectedDrive.currentUserRole === DRIVE_ROLES.OWNER ? (
                    <Button
                      variant="destructive"
                      className="w-full"
                      onClick={() => {
                        onDelete(selectedDrive);
                        setSelectedDrive(null);
                      }}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Drive
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      className="w-full text-destructive"
                      onClick={() => {
                        onLeave(selectedDrive);
                        setSelectedDrive(null);
                      }}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Leave Drive
                    </Button>
                  )}
                </div>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
