import { useState, useCallback } from "react";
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
  GripVertical,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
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
import type { FolderResponse, FileItemResponse } from "@/features/folders/types";
import { fileService } from "@/features/files/services";
import { formatBytes, formatFileType, getFileIcon } from "@/features/files/utils";
import { type ErrorHoundClientError } from "@/lib/errors";
import { ITEM_TYPES } from "@/lib/constants";

interface FolderContentsViewProps {
  driveId: string;
  folders: FolderResponse[];
  files: FileItemResponse[];
  isLoading: boolean;
  isFetching: boolean;
  parentFolderId?: string | null;
  rootFolderId?: string;
  selectedItems: Set<string>;
  onToggleSelect: (id: string) => void;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onEditFolder: (folder: FolderResponse) => void;
  onDeleteFolder: (folder: FolderResponse) => void;
  onDeleteFile: (file: FileItemResponse) => void;
  onRenameFile: (file: FileItemResponse) => void;
  onFileClick: (file: FileItemResponse) => void;
  onMoveFolder: (folder: FolderResponse) => void;
  onMoveFile: (file: FileItemResponse) => void;
}

export function FolderContentsView({
  driveId,
  folders,
  files,
  isLoading,
  isFetching,
  parentFolderId,
  rootFolderId,
  selectedItems,
  onToggleSelect,
  onSelectAll,
  onClearSelection,
  onEditFolder,
  onDeleteFolder,
  onDeleteFile,
  onRenameFile,
  onFileClick,
  onMoveFolder,
  onMoveFile,
}: FolderContentsViewProps) {
  const navigate = useNavigate();
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);

  const allItems = [
    ...folders.map((f) => ({ ...f, _type: ITEM_TYPES.FOLDER as typeof ITEM_TYPES.FOLDER })),
    ...files.map((f) => ({ ...f, _type: ITEM_TYPES.FILE as typeof ITEM_TYPES.FILE })),
  ];

  const allSelected = allItems.length > 0 && selectedItems.size === allItems.length;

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

  return (
    <div className={`rounded-lg border bg-card ${isFetching && !isLoading ? "opacity-50 transition-opacity" : ""}`}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-8 sm:w-10">
              <Checkbox
                checked={allSelected}
                onCheckedChange={() => (allSelected ? onClearSelection() : onSelectAll())}
              />
            </TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="hidden xl:table-cell">Uploaded By</TableHead>
            <TableHead className="hidden xl:table-cell">Type</TableHead>
            <TableHead className="hidden lg:table-cell">Modified</TableHead>
            <TableHead className="hidden sm:table-cell text-right">Size</TableHead>
            <TableHead className="w-10 sm:w-12">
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
                <TableCell className="hidden xl:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell className="hidden xl:table-cell"><Skeleton className="h-4 w-16" /></TableCell>
                <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-20" /></TableCell>
                <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
              </TableRow>
            ))
          ) : allItems.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                This folder is empty
              </TableCell>
            </TableRow>
          ) : (
            <>
              {parentFolderId && (
                <ParentFolderRow
                  driveId={driveId}
                  parentFolderId={parentFolderId}
                  isRoot={parentFolderId === rootFolderId}
                />
              )}
              {folders.map((folder) => (
                <DraggableFolderRow
                  key={`folder-${folder.id}`}
                  folder={folder}
                  isSelected={selectedItems.has(folder.id)}
                  onToggleSelect={onToggleSelect}
                  onFolderClick={handleFolderClick}
                  onEditFolder={onEditFolder}
                  onMoveFolder={onMoveFolder}
                  onDeleteFolder={onDeleteFolder}
                />
              ))}

              {files.map((file) => (
                <DraggableFileRow
                  key={`file-${file.id}`}
                  file={file}
                  isSelected={selectedItems.has(file.id)}
                  isDownloading={downloadingFile === file.id}
                  onToggleSelect={onToggleSelect}
                  onFileClick={onFileClick}
                  onDownloadFile={handleDownloadFile}
                  onRenameFile={onRenameFile}
                  onMoveFile={onMoveFile}
                  onDeleteFile={onDeleteFile}
                />
              ))}
            </>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function ParentFolderRow({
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
    <TableRow
      ref={setNodeRef}
      className={`cursor-pointer transition-colors ${isOver ? "bg-primary/10 ring-1 ring-primary/30 ring-inset" : ""}`}
      onClick={() =>
        navigate({
          to: "/drives/$driveId",
          params: { driveId },
          search: isRoot ? {} : { folderId: parentFolderId },
        })
      }
    >
      <TableCell />
      <TableCell>
        <div className="flex items-center gap-2">
          <CornerLeftUp className="h-5 w-5 shrink-0 text-muted-foreground" />
          <span className="font-medium text-muted-foreground">{isRoot ? "/ (root)" : ".."}</span>
        </div>
      </TableCell>
      <TableCell className="hidden xl:table-cell" />
      <TableCell className="hidden xl:table-cell" />
      <TableCell className="hidden lg:table-cell" />
      <TableCell className="hidden sm:table-cell" />
      <TableCell />
    </TableRow>
  );
}

function DraggableFolderRow({
  folder,
  isSelected,
  onToggleSelect,
  onFolderClick,
  onEditFolder,
  onMoveFolder,
  onDeleteFolder,
}: {
  folder: FolderResponse;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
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
    <TableRow
      ref={(node) => {
        setDragRef(node);
        setDropRef(node);
      }}
      className={`cursor-pointer transition-colors ${isDragging ? "opacity-40" : ""} ${isOver ? "bg-primary/10 ring-1 ring-primary/30 ring-inset" : ""}`}
      onClick={() => onFolderClick(folder)}
    >
      <TableCell onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-1">
          <span
            {...attributes}
            {...listeners}
            className="hidden sm:inline cursor-grab text-muted-foreground hover:text-foreground"
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="h-4 w-4" />
          </span>
          <Checkbox
            checked={isSelected}
            onCheckedChange={() => onToggleSelect(folder.id)}
          />
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Folder
            className="h-5 w-5 shrink-0"
            style={{ color: folder.color }}
            fill={folder.color}
          />
          <span className="font-medium truncate max-w-40 sm:max-w-64">{folder.name}</span>
          {folder.itemCount > 0 && (
            <Badge variant="secondary" className="shrink-0 text-xs px-1.5 py-0 hidden sm:inline-flex">
              {folder.itemCount}
            </Badge>
          )}
        </div>
      </TableCell>
      <TableCell className="hidden xl:table-cell text-sm text-muted-foreground">—</TableCell>
      <TableCell className="hidden xl:table-cell text-sm text-muted-foreground">Folder</TableCell>
      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
        {new Date(folder.createdAt).toLocaleDateString("en-CA")}
      </TableCell>
      <TableCell className="hidden sm:table-cell text-right text-sm text-muted-foreground">—</TableCell>
      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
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
            <DropdownMenuItem
              onClick={() => onDeleteFolder(folder)}
              className="text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Move to Trash
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}

function DraggableFileRow({
  file,
  isSelected,
  isDownloading,
  onToggleSelect,
  onFileClick,
  onDownloadFile,
  onRenameFile,
  onMoveFile,
  onDeleteFile,
}: {
  file: FileItemResponse;
  isSelected: boolean;
  isDownloading: boolean;
  onToggleSelect: (id: string) => void;
  onFileClick: (file: FileItemResponse) => void;
  onDownloadFile: (file: FileItemResponse) => void;
  onRenameFile: (file: FileItemResponse) => void;
  onMoveFile: (file: FileItemResponse) => void;
  onDeleteFile: (file: FileItemResponse) => void;
}) {
  const Icon = getFileIcon(file.mimeType);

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
    <TableRow
      ref={setNodeRef}
      className={`cursor-pointer ${isDragging ? "opacity-40" : ""}`}
      onClick={() => onFileClick(file)}
    >
      <TableCell onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-1">
          <span
            {...attributes}
            {...listeners}
            className="hidden sm:inline cursor-grab text-muted-foreground hover:text-foreground"
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="h-4 w-4" />
          </span>
          <Checkbox
            checked={isSelected}
            onCheckedChange={() => onToggleSelect(file.id)}
          />
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Icon className="h-5 w-5 shrink-0 text-muted-foreground" />
          <span className="truncate max-w-40 sm:max-w-64">{file.name}</span>
        </div>
      </TableCell>
      <TableCell className="hidden xl:table-cell text-sm text-muted-foreground">
        {file.uploaderName}
      </TableCell>
      <TableCell className="hidden xl:table-cell text-sm text-muted-foreground">
        {formatFileType(file.mimeType)}
      </TableCell>
      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
        {new Date(file.createdAt).toLocaleDateString("en-CA")}
      </TableCell>
      <TableCell className="hidden sm:table-cell text-right text-sm text-muted-foreground">
        {formatBytes(file.sizeInBytes)}
      </TableCell>
      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isDownloading}>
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
            <DropdownMenuItem
              onClick={() => onDeleteFile(file)}
              className="text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Move to Trash
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}
