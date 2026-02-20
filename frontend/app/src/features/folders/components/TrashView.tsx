import { useState } from "react";
import { Folder, Trash2, RotateCcw, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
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
  useTrash,
  useRestoreFolder,
  usePermanentDeleteFolder,
  useEmptyTrash,
} from "@/features/folders/queries";
import { useRestoreFile, usePermanentDeleteFile } from "@/features/files/queries";
import type { TrashItemResponse } from "@/features/folders/types";
import { formatBytes, getFileIcon } from "@/features/files/utils";
import { type ErrorHoundClientError } from "@/lib/errors";
import { ITEM_TYPES } from "@/lib/constants";

interface TrashViewProps {
  driveId: string;
}

export function TrashView({ driveId }: TrashViewProps) {
  const { data: trashData, isLoading } = useTrash(driveId);
  const restoreFolder = useRestoreFolder();
  const restoreFile = useRestoreFile();
  const permanentDeleteFolder = usePermanentDeleteFolder();
  const permanentDeleteFile = usePermanentDeleteFile();
  const emptyTrash = useEmptyTrash();

  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const [itemToPermDelete, setItemToPermDelete] = useState<TrashItemResponse | null>(null);

  const items = trashData?.data ?? [];

  const handleRestore = async (item: TrashItemResponse) => {
    setActionInProgress(item.id);
    try {
      if (item.type === ITEM_TYPES.FOLDER) {
        await restoreFolder.mutateAsync({ driveId, folderId: item.id });
      } else {
        await restoreFile.mutateAsync({ driveId, fileId: item.id });
      }
      toast.success(`Restored "${item.name}"`);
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
        await permanentDeleteFolder.mutateAsync({ driveId, folderId: item.id });
      } else {
        await permanentDeleteFile.mutateAsync({ driveId, fileId: item.id });
      }
      toast.success(`Permanently deleted "${item.name}"`);
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to delete item");
    } finally {
      setActionInProgress(null);
      setItemToPermDelete(null);
    }
  };

  const handleEmptyTrash = async () => {
    try {
      await emptyTrash.mutateAsync(driveId);
      toast.success("Trash emptied");
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to empty trash");
    } finally {
      setConfirmEmpty(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {items.length} item{items.length !== 1 ? "s" : ""} in trash
        </p>
        {items.length > 0 && (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setConfirmEmpty(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Empty Trash
          </Button>
        )}
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead className="hidden sm:table-cell">Type</TableHead>
            <TableHead className="hidden sm:table-cell">Size</TableHead>
            <TableHead className="hidden md:table-cell">Deleted</TableHead>
            <TableHead className="text-right w-48">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-16" /></TableCell>
                <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-16" /></TableCell>
                <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell><Skeleton className="h-8 w-32 ml-auto" /></TableCell>
              </TableRow>
            ))
          ) : items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                Trash is empty
              </TableCell>
            </TableRow>
          ) : (
            items.map((item) => {
              const isProcessing = actionInProgress === item.id;
              const Icon = item.type === ITEM_TYPES.FOLDER ? Folder : getFileIcon(item.mimeType ?? "");

              return (
                <TableRow key={item.id} className={isProcessing ? "opacity-50" : ""}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Icon className="h-5 w-5 shrink-0 text-muted-foreground" />
                      <span className="truncate max-w-64">{item.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-muted-foreground text-sm capitalize">
                    {item.type}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-muted-foreground text-sm">
                    {item.sizeInBytes != null ? formatBytes(item.sizeInBytes) : "--"}
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground text-sm">
                    {item.deletedAt ? new Date(item.deletedAt).toLocaleDateString() : "--"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRestore(item)}
                        disabled={isProcessing}
                      >
                        {isProcessing ? (
                          <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <RotateCcw className="mr-1 h-3.5 w-3.5" />
                        )}
                        Restore
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setItemToPermDelete(item)}
                        disabled={isProcessing}
                      >
                        <Trash2 className="mr-1 h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      <AlertDialog open={confirmEmpty} onOpenChange={(open) => !open && setConfirmEmpty(false)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Empty Trash</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete all {items.length} item{items.length !== 1 ? "s" : ""} in trash. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleEmptyTrash();
              }}
              className={buttonVariants({ variant: "destructive" })}
            >
              Empty Trash
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!itemToPermDelete} onOpenChange={(open) => !open && setItemToPermDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Permanently Delete</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete "{itemToPermDelete?.name}"? This action cannot be undone.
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
