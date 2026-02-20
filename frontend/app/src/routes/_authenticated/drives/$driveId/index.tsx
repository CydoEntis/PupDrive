import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { DndContext, PointerSensor, useSensor, useSensors, DragOverlay } from "@dnd-kit/core";
import { z } from "zod";
import { FolderPlus, Trash2, Users, Folder as FolderIcon, LayoutGrid, List, ArrowUpDown, Check } from "lucide-react";
import { toast } from "sonner";
import { useDriveDetails } from "@/features/drives/queries";
import { useFolderContents, useSoftDeleteFolder } from "@/features/folders/queries";
import { useSoftDeleteFile } from "@/features/files/queries";
import { FolderBreadcrumbs } from "@/features/folders/components/FolderBreadcrumbs";
import { FolderContentsView } from "@/features/folders/components/FolderContentsView";
import { FolderContentsGrid } from "@/features/folders/components/FolderContentsGrid";
import { UpsertFolderModal } from "@/features/folders/components/UpsertFolderModal";
import { RenameFileModal } from "@/features/files/components/RenameFileModal";
import { FileUploadButton } from "@/features/files/components/FileUploadButton";
import { FilePreviewModal } from "@/features/files/components/FilePreviewModal";
import { MoveItemModal } from "@/features/folders/components/MoveItemModal";
import { useDragAndDrop } from "@/features/folders/hooks/useDragAndDrop";
import { getFileIcon } from "@/features/files/utils";
import { formatBytes } from "@/features/files/utils";
import type { FolderResponse, FileItemResponse } from "@/features/folders/types";
import { type ErrorHoundClientError } from "@/lib/errors";
import { ITEM_TYPES, SORT_FIELDS } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import { Button, buttonVariants } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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

const VIEW_MODE_KEY = "pupdrive-view-mode";

type ViewMode = "list" | "grid";

function getStoredViewMode(): ViewMode {
  try {
    const stored = localStorage.getItem(VIEW_MODE_KEY);
    if (stored === "grid" || stored === "list") return stored;
  } catch {}
  return "list";
}

const driveExplorerSearch = z.object({
  folderId: z.string().optional(),
  search: z.string().optional(),
  sortBy: z.enum([SORT_FIELDS.NAME, SORT_FIELDS.CREATED_AT, SORT_FIELDS.SIZE, SORT_FIELDS.TYPE]).optional(),
  ascending: z.boolean().optional(),
});

const SORT_OPTIONS = [
  { label: "Name A-Z", sortBy: SORT_FIELDS.NAME, ascending: true },
  { label: "Name Z-A", sortBy: SORT_FIELDS.NAME, ascending: false },
  { label: "Newest First", sortBy: SORT_FIELDS.CREATED_AT, ascending: false },
  { label: "Oldest First", sortBy: SORT_FIELDS.CREATED_AT, ascending: true },
  { label: "Largest First", sortBy: SORT_FIELDS.SIZE, ascending: false },
  { label: "Smallest First", sortBy: SORT_FIELDS.SIZE, ascending: true },
  { label: "Type A-Z", sortBy: SORT_FIELDS.TYPE, ascending: true },
  { label: "Type Z-A", sortBy: SORT_FIELDS.TYPE, ascending: false },
];

export const Route = createFileRoute("/_authenticated/drives/$driveId/")({
  validateSearch: driveExplorerSearch,
  component: DriveExplorerPage,
});

function DriveExplorerPage() {
  const { driveId } = Route.useParams();
  const { folderId, search: searchParam, sortBy: sortByParam, ascending: ascendingParam } = Route.useSearch();
  const navigate = Route.useNavigate();

  const sortBy = sortByParam ?? SORT_FIELDS.NAME;
  const ascending = ascendingParam ?? true;

  const { data: drive, isLoading: driveLoading, error: driveError } = useDriveDetails(driveId);

  const currentFolderId = folderId || drive?.rootFolderId;

  const { data: contents, isLoading: contentsLoading, isFetching } = useFolderContents(
    driveId,
    currentFolderId,
    { searchTerm: searchParam || undefined, sortBy, ascending }
  );

  const softDeleteFolder = useSoftDeleteFolder();
  const softDeleteFile = useSoftDeleteFile();

  const [viewMode, setViewMode] = useState<ViewMode>(getStoredViewMode);
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<FolderResponse | null>(null);
  const [renamingFile, setRenamingFile] = useState<FileItemResponse | null>(null);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [itemToDelete, setItemToDelete] = useState<{ type: "folder" | "file"; item: FolderResponse | FileItemResponse } | null>(null);
  const [previewFile, setPreviewFile] = useState<FileItemResponse | null>(null);
  const [moveItems, setMoveItems] = useState<{ type: "folder" | "file"; id: string; name: string }[]>([]);
  const [activeDragItem, setActiveDragItem] = useState<{ type: "folder" | "file"; id: string; name: string; color?: string; mimeType?: string } | null>(null);

  const { handleDragEnd } = useDragAndDrop(driveId);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    try { localStorage.setItem(VIEW_MODE_KEY, mode); } catch {}
  };

  const handleSearch = (value: string) => {
    navigate({
      search: (prev) => {
        const next = { ...prev, search: value || undefined };
        if (!next.search) delete next.search;
        return next;
      },
      replace: true,
    });
  };

  const handleSort = (newSortBy: string, newAscending: boolean) => {
    navigate({
      search: (prev) => ({
        ...prev,
        sortBy: newSortBy as "name" | "createdat" | "size" | "type",
        ascending: newAscending,
      }),
      replace: true,
    });
  };

  const handleToggleSelect = (id: string) => {
    setSelectedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (!contents) return;
    const allIds = [
      ...contents.folders.map((f) => f.id),
      ...contents.files.map((f) => f.id),
    ];
    setSelectedItems(new Set(allIds));
  };

  const handleEditFolder = (folder: FolderResponse) => {
    setEditingFolder(folder);
    setFolderModalOpen(true);
  };

  const handleCloseFolderModal = () => {
    setFolderModalOpen(false);
    setEditingFolder(null);
  };

  const confirmDelete = async () => {
    const target = itemToDelete;
    if (!target) return;
    try {
      if (target.type === ITEM_TYPES.FOLDER) {
        await softDeleteFolder.mutateAsync({ driveId, folderId: target.item.id });
        toast.success("Folder moved to trash");
      } else {
        await softDeleteFile.mutateAsync({ driveId, fileId: target.item.id });
        toast.success("File moved to trash");
      }
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to delete item");
    } finally {
      setItemToDelete(null);
    }
  };

  const totalItems = (contents?.totalFolders ?? 0) + (contents?.totalFiles ?? 0);
  const totalSize = contents?.files.reduce((sum, f) => sum + f.sizeInBytes, 0) ?? 0;

  if (driveLoading) {
    return (
      <div className="space-y-4 px-4 py-6 sm:px-6 sm:py-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (driveError || !drive) {
    return (
      <div className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="rounded-lg border bg-card py-8">
          <p className="text-center text-destructive">Failed to load drive.</p>
        </div>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(event) => {
        const data = event.active.data.current as { type: "folder" | "file"; id: string; name: string; color?: string; mimeType?: string } | undefined;
        if (data) setActiveDragItem(data);
      }}
      onDragEnd={(event) => {
        setActiveDragItem(null);
        handleDragEnd(event);
      }}
      onDragCancel={() => setActiveDragItem(null)}
    >
    <div className="space-y-4 px-4 py-4 sm:px-6 sm:py-6">
      {contents && (
        <FolderBreadcrumbs
          driveId={driveId}
          breadcrumbs={contents.breadcrumbs}
          driveName={drive.name}
          driveColor={drive.color}
          rootFolderId={drive.rootFolderId ?? undefined}
        />
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{drive.name}</h1>
          {contents && (
            <p className="text-sm text-muted-foreground">
              {totalItems} item{totalItems !== 1 ? "s" : ""} &middot; {formatBytes(totalSize)}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          {selectedItems.size > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                toast.info(`${selectedItems.size} items selected - bulk operations coming soon`);
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              {selectedItems.size} selected
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={() => navigate({ to: "/drives/$driveId/members", params: { driveId } })} title="Members">
            <Users className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setFolderModalOpen(true)}>
              <FolderPlus className="mr-2 h-4 w-4" />
              New Folder
            </Button>
            <FileUploadButton driveId={driveId} folderId={currentFolderId} />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={searchParam ?? ""}
          onSearch={handleSearch}
          placeholder="Search files and folders..."
          className="flex-1 sm:max-w-sm"
        />

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <ArrowUpDown className="mr-2 h-4 w-4" />
                {SORT_OPTIONS.find((o) => o.sortBy === sortBy && o.ascending === ascending)?.label ?? "Sort"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {SORT_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option.label}
                  onClick={() => handleSort(option.sortBy, option.ascending)}
                >
                  <Check className={`mr-2 h-4 w-4 ${sortBy === option.sortBy && ascending === option.ascending ? "opacity-100" : "opacity-0"}`} />
                  {option.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="flex items-center gap-1 rounded-md border p-0.5">
            <Button
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="icon"
              className="h-7 w-7"
              onClick={() => handleViewModeChange("grid")}
              title="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="icon"
              className="h-7 w-7"
              onClick={() => handleViewModeChange("list")}
              title="List view"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {viewMode === "list" ? (
        <FolderContentsView
          driveId={driveId}
          folders={contents?.folders ?? []}
          files={contents?.files ?? []}
          isLoading={contentsLoading}
          isFetching={isFetching}
          parentFolderId={contents?.parentFolderId}
          rootFolderId={drive?.rootFolderId}
          selectedItems={selectedItems}
          onToggleSelect={handleToggleSelect}
          onSelectAll={handleSelectAll}
          onClearSelection={() => setSelectedItems(new Set())}
          onEditFolder={handleEditFolder}
          onDeleteFolder={(folder) => setItemToDelete({ type: ITEM_TYPES.FOLDER, item: folder })}
          onDeleteFile={(file) => setItemToDelete({ type: ITEM_TYPES.FILE, item: file })}
          onRenameFile={setRenamingFile}
          onFileClick={setPreviewFile}
          onMoveFolder={(folder) => setMoveItems([{ type: ITEM_TYPES.FOLDER, id: folder.id, name: folder.name }])}
          onMoveFile={(file) => setMoveItems([{ type: ITEM_TYPES.FILE, id: file.id, name: file.name }])}
        />
      ) : (
        <FolderContentsGrid
          driveId={driveId}
          folders={contents?.folders ?? []}
          files={contents?.files ?? []}
          isLoading={contentsLoading}
          isFetching={isFetching}
          parentFolderId={contents?.parentFolderId}
          rootFolderId={drive?.rootFolderId}
          onEditFolder={handleEditFolder}
          onDeleteFolder={(folder) => setItemToDelete({ type: ITEM_TYPES.FOLDER, item: folder })}
          onDeleteFile={(file) => setItemToDelete({ type: ITEM_TYPES.FILE, item: file })}
          onRenameFile={setRenamingFile}
          onFileClick={setPreviewFile}
          onMoveFolder={(folder) => setMoveItems([{ type: ITEM_TYPES.FOLDER, id: folder.id, name: folder.name }])}
          onMoveFile={(file) => setMoveItems([{ type: ITEM_TYPES.FILE, id: file.id, name: file.name }])}
        />
      )}

      <UpsertFolderModal
        open={folderModalOpen}
        onClose={handleCloseFolderModal}
        driveId={driveId}
        parentFolderId={currentFolderId}
        folder={editingFolder}
      />

      <RenameFileModal
        open={!!renamingFile}
        onClose={() => setRenamingFile(null)}
        driveId={driveId}
        file={renamingFile}
      />

      <AlertDialog open={!!itemToDelete} onOpenChange={(open) => !open && setItemToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Move to Trash</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to move "{itemToDelete?.item && 'name' in itemToDelete.item ? itemToDelete.item.name : ''}" to trash?
              {itemToDelete?.type === ITEM_TYPES.FOLDER && " All contents will also be moved to trash."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmDelete();
              }}
              className={buttonVariants({ variant: "destructive" })}
            >
              Move to Trash
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <FilePreviewModal
        open={!!previewFile}
        onClose={() => setPreviewFile(null)}
        driveId={driveId}
        file={previewFile}
      />

      <MoveItemModal
        open={moveItems.length > 0}
        onClose={() => setMoveItems([])}
        driveId={driveId}
        items={moveItems}
      />
    </div>

    <DragOverlay dropAnimation={null}>
      {activeDragItem && (
        <div className="flex items-center gap-2 bg-background border rounded-md px-3 py-2 shadow-lg text-sm">
          {activeDragItem.type === ITEM_TYPES.FOLDER ? (
            <FolderIcon className="h-4 w-4 shrink-0" style={{ color: activeDragItem.color }} fill={activeDragItem.color} />
          ) : (
            (() => { const Icon = getFileIcon(activeDragItem.mimeType ?? ""); return <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />; })()
          )}
          <span className="truncate max-w-48">{activeDragItem.name}</span>
        </div>
      )}
    </DragOverlay>
    </DndContext>
  );
}
