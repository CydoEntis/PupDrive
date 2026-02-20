import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import {
  Folder,
  CornerLeftUp,
  MoreHorizontal,
  Pencil,
  Trash2,
  Download,
  Loader2,
  FolderInput,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { FolderResponse, FileItemResponse } from "@/features/folders/types";
import { fileService } from "@/features/files/services";
import { formatBytes, getFileIcon } from "@/features/files/utils";
import { type ErrorHoundClientError } from "@/lib/errors";
import { ITEM_TYPES } from "@/lib/constants";

interface FolderContentsGridProps {
  driveId: string;
  folders: FolderResponse[];
  files: FileItemResponse[];
  isLoading: boolean;
  isFetching: boolean;
  parentFolderId?: string | null;
  rootFolderId?: string;
  onEditFolder: (folder: FolderResponse) => void;
  onDeleteFolder: (folder: FolderResponse) => void;
  onDeleteFile: (file: FileItemResponse) => void;
  onRenameFile: (file: FileItemResponse) => void;
  onFileClick: (file: FileItemResponse) => void;
  onMoveFolder: (folder: FolderResponse) => void;
  onMoveFile: (file: FileItemResponse) => void;
}

export function FolderContentsGrid({
  driveId,
  folders,
  files,
  isLoading,
  isFetching,
  parentFolderId,
  rootFolderId,
  onEditFolder,
  onDeleteFolder,
  onDeleteFile,
  onRenameFile,
  onFileClick,
  onMoveFolder,
  onMoveFile,
}: FolderContentsGridProps) {
  const navigate = useNavigate();
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);

  const handleDownloadFile = useCallback(async (file: FileItemResponse) => {
    setDownloadingFile(file.id);
    try {
      const blob = await fileService.downloadFile(driveId, file.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to download file");
    } finally {
      setDownloadingFile(null);
    }
  }, [driveId]);

  const handleFolderClick = (folder: FolderResponse) => {
    navigate({
      to: "/drives/$driveId",
      params: { driveId },
      search: { folderId: folder.id },
    });
  };

  const isEmpty = folders.length === 0 && files.length === 0;

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <Card key={i} className="p-0 overflow-hidden">
            <Skeleton className="h-32 w-full" />
            <div className="p-3 space-y-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="rounded-lg border py-12">
        <p className="text-center text-sm text-muted-foreground">
          This folder is empty
        </p>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 ${isFetching ? "opacity-50 transition-opacity" : ""}`}>
      {parentFolderId && (
        <ParentFolderCard
          driveId={driveId}
          parentFolderId={parentFolderId}
          isRoot={parentFolderId === rootFolderId}
        />
      )}
      {folders.map((folder) => (
        <DraggableFolderCard
          key={`folder-${folder.id}`}
          folder={folder}
          onFolderClick={handleFolderClick}
          onEditFolder={onEditFolder}
          onMoveFolder={onMoveFolder}
          onDeleteFolder={onDeleteFolder}
        />
      ))}
      {files.map((file) => (
        <DraggableFileCard
          key={`file-${file.id}`}
          driveId={driveId}
          file={file}
          isDownloading={downloadingFile === file.id}
          onFileClick={onFileClick}
          onDownloadFile={handleDownloadFile}
          onRenameFile={onRenameFile}
          onMoveFile={onMoveFile}
          onDeleteFile={onDeleteFile}
        />
      ))}
    </div>
  );
}

function ParentFolderCard({
  driveId,
  parentFolderId,
  isRoot,
}: {
  driveId: string;
  parentFolderId: string;
  isRoot: boolean;
}) {
  const navigate = useNavigate();

  const { setNodeRef, isOver } = useDroppable({
    id: "drop-parent-folder",
    data: { type: ITEM_TYPES.FOLDER as typeof ITEM_TYPES.FOLDER, folderId: parentFolderId },
  });

  return (
    <Card
      ref={setNodeRef}
      className={`cursor-pointer p-0 overflow-hidden transition-colors hover:bg-muted/50 ${isOver ? "ring-2 ring-primary/30" : ""}`}
      onClick={() =>
        navigate({
          to: "/drives/$driveId",
          params: { driveId },
          search: isRoot ? {} : { folderId: parentFolderId },
        })
      }
    >
      <div className="flex h-32 items-center justify-center bg-muted/30">
        <CornerLeftUp className="h-10 w-10 text-muted-foreground" />
      </div>
      <div className="p-3">
        <p className="truncate text-sm font-medium text-muted-foreground">
          {isRoot ? "/ (root)" : ".."}
        </p>
      </div>
    </Card>
  );
}

function DraggableFolderCard({
  folder,
  onFolderClick,
  onEditFolder,
  onMoveFolder,
  onDeleteFolder,
}: {
  folder: FolderResponse;
  onFolderClick: (folder: FolderResponse) => void;
  onEditFolder: (folder: FolderResponse) => void;
  onMoveFolder: (folder: FolderResponse) => void;
  onDeleteFolder: (folder: FolderResponse) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef: setDragRef,
    isDragging,
  } = useDraggable({
    id: `drag-folder-${folder.id}`,
    data: { type: ITEM_TYPES.FOLDER as typeof ITEM_TYPES.FOLDER, id: folder.id, name: folder.name, color: folder.color },
  });

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `drop-folder-${folder.id}`,
    data: { type: ITEM_TYPES.FOLDER as typeof ITEM_TYPES.FOLDER, folderId: folder.id },
  });

  return (
    <Card
      ref={(node) => {
        setDragRef(node);
        setDropRef(node);
      }}
      className={`group cursor-pointer p-0 overflow-hidden transition-colors hover:bg-muted/50 ${isDragging ? "opacity-40" : ""} ${isOver ? "ring-2 ring-primary/30" : ""}`}
      onClick={() => onFolderClick(folder)}
      {...attributes}
      {...listeners}
    >
      <div className="flex h-32 items-center justify-center" style={{ backgroundColor: `${folder.color}10` }}>
        <Folder
          className="h-12 w-12"
          style={{ color: folder.color }}
          fill={folder.color}
        />
      </div>
      <div className="flex items-start justify-between p-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{folder.name}</p>
          <p className="text-xs text-muted-foreground">
            {folder.itemCount} item{folder.itemCount !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEditFolder(folder)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onMoveFolder(folder)}>
                <FolderInput className="mr-2 h-4 w-4" />
                Move
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onDeleteFolder(folder)} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Move to Trash
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </Card>
  );
}

function ImageThumbnail({ driveId, file }: { driveId: string; file: FileItemResponse }) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let revoked = false;

    fileService.downloadFile(driveId, file.id)
      .then((blob) => {
        if (revoked) return;
        setBlobUrl(URL.createObjectURL(blob));
      })
      .catch(() => {})
      .finally(() => {
        if (!revoked) setLoading(false);
      });

    return () => {
      revoked = true;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [driveId, file.id]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (blobUrl) {
    return (
      <img
        src={blobUrl}
        alt={file.name}
        className="h-full w-full object-cover"
      />
    );
  }

  const Icon = getFileIcon(file.mimeType);
  return (
    <div className="flex h-full items-center justify-center">
      <Icon className="h-10 w-10 text-muted-foreground" />
    </div>
  );
}

function DraggableFileCard({
  driveId,
  file,
  isDownloading,
  onFileClick,
  onDownloadFile,
  onRenameFile,
  onMoveFile,
  onDeleteFile,
}: {
  driveId: string;
  file: FileItemResponse;
  isDownloading: boolean;
  onFileClick: (file: FileItemResponse) => void;
  onDownloadFile: (file: FileItemResponse) => void;
  onRenameFile: (file: FileItemResponse) => void;
  onMoveFile: (file: FileItemResponse) => void;
  onDeleteFile: (file: FileItemResponse) => void;
}) {
  const Icon = getFileIcon(file.mimeType);
  const isImage = file.mimeType.startsWith("image/");

  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging,
  } = useDraggable({
    id: `drag-file-${file.id}`,
    data: { type: ITEM_TYPES.FILE as typeof ITEM_TYPES.FILE, id: file.id, name: file.name, mimeType: file.mimeType },
  });

  return (
    <Card
      ref={setNodeRef}
      className={`group cursor-pointer p-0 overflow-hidden transition-colors hover:bg-muted/50 ${isDragging ? "opacity-40" : ""}`}
      onClick={() => onFileClick(file)}
      {...attributes}
      {...listeners}
    >
      <div className="h-32 bg-muted/30">
        {isImage ? (
          <ImageThumbnail driveId={driveId} file={file} />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Icon className="h-10 w-10 text-muted-foreground" />
          </div>
        )}
      </div>
      <div className="flex items-start justify-between p-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{file.name}</p>
          <p className="text-xs text-muted-foreground">
            {formatBytes(file.sizeInBytes)}
          </p>
        </div>
        <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7" disabled={isDownloading}>
                {isDownloading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <MoreHorizontal className="h-4 w-4" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onDownloadFile(file)}>
                <Download className="mr-2 h-4 w-4" />
                Download
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onRenameFile(file)}>
                <Pencil className="mr-2 h-4 w-4" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onMoveFile(file)}>
                <FolderInput className="mr-2 h-4 w-4" />
                Move
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onDeleteFile(file)} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Move to Trash
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </Card>
  );
}
