import { useCallback } from "react";
import type { DragEndEvent } from "@dnd-kit/core";
import { toast } from "sonner";
import { useMoveFolder } from "@/features/folders/queries";
import { useMoveFile } from "@/features/files/queries";
import { type ErrorHoundClientError } from "@/lib/errors";
import { ITEM_TYPES } from "@/lib/constants";

export function useDragAndDrop(driveId: string) {
  const moveFolder = useMoveFolder();
  const moveFile = useMoveFile();

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over) return;

      const dragData = active.data.current as
        | { type: "folder" | "file"; id: string; name: string }
        | undefined;
      const dropData = over.data.current as
        | { type: "folder" | "breadcrumb"; folderId: string }
        | undefined;

      if (!dragData || !dropData) return;

      const targetFolderId = dropData.folderId;

      // Don't drop a folder onto itself
      if (dragData.type === ITEM_TYPES.FOLDER && dragData.id === targetFolderId) return;

      try {
        if (dragData.type === ITEM_TYPES.FOLDER) {
          await moveFolder.mutateAsync({
            driveId,
            folderId: dragData.id,
            targetParentFolderId: targetFolderId,
          });
        } else {
          await moveFile.mutateAsync({
            driveId,
            fileId: dragData.id,
            targetFolderId,
          });
        }
        toast.success(`Moved "${dragData.name}"`);
      } catch (error) {
        const ehError = error as ErrorHoundClientError;
        toast.error(ehError.message || "Failed to move item");
      }
    },
    [driveId, moveFolder, moveFile]
  );

  return { handleDragEnd };
}
