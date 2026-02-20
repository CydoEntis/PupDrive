import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Folder,
  Trash2,
  RotateCcw,
  Loader2,
  AlertCircle,
  Calendar,
  HardDrive,
  MoreHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  useGlobalTrash,
  useRestoreFolder,
  usePermanentDeleteFolder,
} from "@/features/folders/queries";
import { useRestoreFile, usePermanentDeleteFile } from "@/features/files/queries";
import { useDrives } from "@/features/drives/queries";
import type { TrashItemResponse } from "@/features/folders/types";
import { formatBytes, getFileIcon } from "@/features/files/utils";
import { type ErrorHoundClientError } from "@/lib/errors";
import { ITEM_TYPES } from "@/lib/constants";

export const Route = createFileRoute("/_authenticated/trash")({
  component: TrashPage,
});

const TRASH_RETENTION_DAYS = 30;

function getDaysLeft(deletedAt: string | null): number | null {
  if (!deletedAt) return null;
  const deleted = new Date(deletedAt);
  const expiresAt = new Date(
    deleted.getTime() + TRASH_RETENTION_DAYS * 86400000,
  );
  const now = new Date();
  const daysLeft = Math.ceil(
    (expiresAt.getTime() - now.getTime()) / 86400000,
  );
  return Math.max(0, daysLeft);
}

function getDaysLeftColor(days: number): string {
  if (days <= 7) return "text-destructive";
  if (days <= 14) return "text-amber-600 dark:text-amber-500";
  return "text-muted-foreground";
}

function TrashPage() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [driveFilter, setDriveFilter] = useState<string>("all");
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());

  const params = {
    page,
    pageSize: 50,
    ...(driveFilter !== "all" && { driveId: driveFilter }),
    ...(searchTerm && { searchTerm }),
  };

  const { data: trashData, isLoading } = useGlobalTrash(params);
  const { data: drivesData } = useDrives({ pageSize: 100 });
  const restoreFolder = useRestoreFolder();
  const restoreFile = useRestoreFile();
  const permanentDeleteFolder = usePermanentDeleteFolder();
  const permanentDeleteFile = usePermanentDeleteFile();

  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [itemToPermDelete, setItemToPermDelete] = useState<TrashItemResponse | null>(null);

  const items = trashData?.data ?? [];
  const meta = trashData?.meta;
  const drives = drivesData?.data ?? [];

  const allSelected = items.length > 0 && selectedItems.size === items.length;

  const handleToggleSelect = (id: string) => {
    setSelectedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (allSelected) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(items.map((i) => i.id)));
    }
  };

  const handleRestore = async (item: TrashItemResponse) => {
    setActionInProgress(item.id);
    try {
      if (item.type === ITEM_TYPES.FOLDER) {
        await restoreFolder.mutateAsync({
          driveId: item.driveId,
          folderId: item.id,
        });
      } else {
        await restoreFile.mutateAsync({
          driveId: item.driveId,
          fileId: item.id,
        });
      }
      toast.success(`Restored "${item.name}"`);
      setSelectedItems((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to restore item");
    } finally {
      setActionInProgress(null);
    }
  };

  const handlePermanentDelete = async () => {
    const item = itemToPermDelete;
    if (!item) return;
    setActionInProgress(item.id);
    try {
      if (item.type === ITEM_TYPES.FOLDER) {
        await permanentDeleteFolder.mutateAsync({
          driveId: item.driveId,
          folderId: item.id,
        });
      } else {
        await permanentDeleteFile.mutateAsync({
          driveId: item.driveId,
          fileId: item.id,
        });
      }
      toast.success(`Permanently deleted "${item.name}"`);
      setSelectedItems((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to delete item");
    } finally {
      setActionInProgress(null);
      setItemToPermDelete(null);
    }
  };

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Trash</h1>
        <p className="mt-1 text-muted-foreground">
          Items in trash will be permanently deleted after{" "}
          {TRASH_RETENTION_DAYS} days
        </p>
      </div>

      {/* Warning Banner */}
      <Alert className="border-amber-500/50 bg-amber-50 text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
        <AlertCircle className="h-4 w-4 text-amber-600! dark:text-amber-400!" />
        <AlertTitle>Automatic deletion reminder</AlertTitle>
        <AlertDescription className="text-amber-800 dark:text-amber-300">
          Files will be automatically deleted {TRASH_RETENTION_DAYS} days after
          being moved to trash. Restore important files before they're gone
          forever.
        </AlertDescription>
      </Alert>

      {/* Search + Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput
          value={searchTerm}
          onSearch={(value) => { setSearchTerm(value); setPage(1); }}
          placeholder="Search trash by filename or person..."
          showButton
          className="flex-1"
        />

        <Select
          value={driveFilter}
          onValueChange={(v) => {
            setDriveFilter(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-50">
            <HardDrive className="mr-2 h-4 w-4 text-muted-foreground" />
            <SelectValue placeholder="Drive" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All drives</SelectItem>
            {drives.map((drive) => (
              <SelectItem key={drive.id} value={drive.id}>
                {drive.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Trash Table */}
      <div className="rounded-lg border bg-card">
        <div className="px-4 py-4 sm:px-6">
          <h2 className="text-lg font-semibold">Trashed Items</h2>
          <p className="text-sm text-muted-foreground">
            {meta
              ? `${meta.totalCount} item${meta.totalCount !== 1 ? "s" : ""} in trash`
              : "View and manage your deleted files and folders"}
            {searchTerm ? ` matching "${searchTerm}"` : ""}
            {driveFilter !== "all"
              ? ` in ${drives.find((d) => d.id === driveFilter)?.name ?? "selected drive"}`
              : ""}
          </p>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8 sm:w-10">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="hidden lg:table-cell">Drive</TableHead>
              <TableHead className="hidden xl:table-cell">Deleted By</TableHead>
              <TableHead className="hidden lg:table-cell">Deleted</TableHead>
              <TableHead className="hidden md:table-cell">Expires</TableHead>
              <TableHead className="hidden md:table-cell text-right">Size</TableHead>
              <TableHead className="w-10">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-4" /></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-5 w-5" />
                      <Skeleton className="h-4 w-40" />
                    </div>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="hidden xl:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="py-12 text-center text-muted-foreground"
                >
                  {searchTerm
                    ? "No trashed items match your search"
                    : "Trash is empty"}
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => {
                const isProcessing = actionInProgress === item.id;
                const Icon =
                  item.type === ITEM_TYPES.FOLDER
                    ? Folder
                    : getFileIcon(item.mimeType ?? "");
                const daysLeft = getDaysLeft(item.deletedAt);

                return (
                  <TableRow
                    key={item.id}
                    className={isProcessing ? "opacity-50" : ""}
                  >
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={selectedItems.has(item.id)}
                        onCheckedChange={() => handleToggleSelect(item.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Icon className="h-5 w-5 shrink-0 text-muted-foreground" />
                        <span className="truncate font-medium max-w-40 sm:max-w-64">
                          {item.name}
                        </span>
                        {item.type === ITEM_TYPES.FOLDER && item.itemCount > 0 && (
                          <Badge variant="secondary" className="shrink-0 text-xs px-1.5 py-0 hidden sm:inline-flex">
                            {item.itemCount}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <HardDrive className="h-3.5 w-3.5" />
                        {item.driveName}
                      </span>
                    </TableCell>
                    <TableCell className="hidden xl:table-cell text-sm text-muted-foreground">
                      {item.deletedByName || "—"}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        {item.deletedAt
                          ? new Date(item.deletedAt).toLocaleDateString("en-CA")
                          : "—"}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {daysLeft !== null ? (
                        <span
                          className={`text-sm font-medium ${getDaysLeftColor(daysLeft)}`}
                        >
                          {daysLeft}d
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          —
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-right text-sm text-muted-foreground">
                      {item.sizeInBytes != null
                        ? formatBytes(item.sizeInBytes)
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right">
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
                          <DropdownMenuItem onClick={() => handleRestore(item)}>
                            <RotateCcw className="mr-2 h-4 w-4" />
                            Restore
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => setItemToPermDelete(item)}
                            className="text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete Permanently
                          </DropdownMenuItem>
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

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {meta.page} of {meta.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= meta.totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Permanent Delete Confirmation */}
      <AlertDialog
        open={!!itemToPermDelete}
        onOpenChange={(open) => !open && setItemToPermDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Permanently Delete</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete &quot;
              {itemToPermDelete?.name}&quot;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handlePermanentDelete();
              }}
              className={buttonVariants({ variant: "destructive" })}
            >
              Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
