import { useState, useMemo } from "react";
import { Folder, ChevronRight, ChevronDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAvailableMoveTargets, useMoveFolder, useBulkMove } from "@/features/folders/queries";
import { useMoveFile } from "@/features/files/queries";
import type { FolderResponse } from "@/features/folders/types";
import { type ErrorHoundClientError } from "@/lib/errors";
import { ITEM_TYPES } from "@/lib/constants";

interface MoveItemModalProps {
  open: boolean;
  onClose: () => void;
  driveId: string;
  items: { type: "folder" | "file"; id: string; name: string }[];
}

interface TreeNode {
  folder: FolderResponse;
  children: TreeNode[];
}

function buildFolderTree(folders: FolderResponse[]): TreeNode | null {
  const root = folders.find((f) => f.isRoot);
  if (!root) return null;

  const childMap = new Map<string | null, FolderResponse[]>();
  for (const f of folders) {
    const parentId = f.parentFolderId ?? null;
    if (!childMap.has(parentId)) childMap.set(parentId, []);
    childMap.get(parentId)!.push(f);
  }

  function buildNode(folder: FolderResponse): TreeNode {
    const children = (childMap.get(folder.id) ?? [])
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(buildNode);
    return { folder, children };
  }

  return buildNode(root);
}

function FolderTreeItem({
  node,
  selectedId,
  onSelect,
  depth = 0,
}: {
  node: TreeNode;
  selectedId: string | null;
  onSelect: (id: string) => void;
  depth?: number;
}) {
  const [expanded, setExpanded] = useState(depth < 2);
  const isSelected = selectedId === node.folder.id;
  const hasChildren = node.children.length > 0;

  return (
    <div>
      <button
        type="button"
        onClick={() => onSelect(node.folder.id)}
        className={`w-full flex items-center gap-1.5 px-2 py-1.5 text-sm rounded-md transition-colors cursor-pointer ${
          isSelected
            ? "bg-primary/10 text-primary ring-1 ring-primary/30"
            : "hover:bg-muted"
        }`}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
            className="shrink-0 p-0.5 hover:bg-muted-foreground/10 rounded cursor-pointer"
          >
            {expanded ? (
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            )}
          </button>
        ) : (
          <span className="w-[18px] shrink-0" />
        )}
        <Folder
          className="h-4 w-4 shrink-0"
          style={{ color: node.folder.color }}
          fill={node.folder.color}
        />
        <span className="truncate">
          {node.folder.isRoot ? "Root" : node.folder.name}
        </span>
      </button>
      {expanded && hasChildren && (
        <div>
          {node.children.map((child) => (
            <FolderTreeItem
              key={child.folder.id}
              node={child}
              selectedId={selectedId}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function MoveItemModal({ open, onClose, driveId, items }: MoveItemModalProps) {
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [isMoving, setIsMoving] = useState(false);

  const excludeFolderId = items.length === 1 && items[0].type === ITEM_TYPES.FOLDER
    ? items[0].id
    : undefined;

  const { data: moveTargets, isLoading } = useAvailableMoveTargets(
    driveId,
    excludeFolderId,
    open
  );

  const moveFolder = useMoveFolder();
  const moveFile = useMoveFile();
  const bulkMove = useBulkMove();

  const tree = useMemo(() => {
    if (!moveTargets) return null;
    return buildFolderTree(moveTargets);
  }, [moveTargets]);

  const handleMove = async () => {
    if (!selectedFolderId || items.length === 0) return;
    setIsMoving(true);

    try {
      if (items.length === 1) {
        const item = items[0];
        if (item.type === ITEM_TYPES.FOLDER) {
          await moveFolder.mutateAsync({
            driveId,
            folderId: item.id,
            targetParentFolderId: selectedFolderId,
          });
        } else {
          await moveFile.mutateAsync({
            driveId,
            fileId: item.id,
            targetFolderId: selectedFolderId,
          });
        }
      } else {
        const folderIds = items.filter((i) => i.type === ITEM_TYPES.FOLDER).map((i) => i.id);
        const fileIds = items.filter((i) => i.type === ITEM_TYPES.FILE).map((i) => i.id);
        await bulkMove.mutateAsync({
          driveId,
          folderIds,
          fileIds,
          targetFolderId: selectedFolderId,
        });
      }

      toast.success(items.length === 1
        ? `Moved "${items[0].name}"`
        : `Moved ${items.length} items`
      );
      handleClose();
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to move item");
    } finally {
      setIsMoving(false);
    }
  };

  const handleClose = () => {
    setSelectedFolderId(null);
    onClose();
  };

  const itemNames = items.length === 1
    ? `"${items[0].name}"`
    : `${items.length} items`;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Move {itemNames}</DialogTitle>
          <DialogDescription>Select a destination folder.</DialogDescription>
        </DialogHeader>

        <div className="max-h-72 overflow-y-auto border rounded-md p-2">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : tree ? (
            <FolderTreeItem
              node={tree}
              selectedId={selectedFolderId}
              onSelect={setSelectedFolderId}
            />
          ) : (
            <p className="text-center py-8 text-muted-foreground text-sm">
              No folders available
            </p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isMoving}>
            Cancel
          </Button>
          <Button onClick={handleMove} disabled={!selectedFolderId || isMoving}>
            {isMoving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Move here
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
