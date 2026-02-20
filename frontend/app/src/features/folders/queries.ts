import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { folderService, trashService } from "./services";
import type { CreateFolderRequest, UpdateFolderRequest, GetFolderContentsParams, GlobalTrashParams } from "./types";
import { driveKeys } from "@/features/drives/queries";

export const folderKeys = {
  all: ["folders"] as const,
  contents: (driveId: string, folderId?: string, params?: GetFolderContentsParams) =>
    [...folderKeys.all, "contents", driveId, folderId, params] as const,
  trash: (driveId: string, page?: number) =>
    [...folderKeys.all, "trash", driveId, page] as const,
  globalTrash: (params?: GlobalTrashParams) =>
    [...folderKeys.all, "globalTrash", params] as const,
  moveTargets: (driveId: string, excludeFolderId?: string) =>
    [...folderKeys.all, "moveTargets", driveId, excludeFolderId] as const,
};

export function useFolderContents(
  driveId: string,
  folderId?: string,
  params: GetFolderContentsParams = {}
) {
  return useQuery({
    queryKey: folderKeys.contents(driveId, folderId, params),
    queryFn: () => folderService.getFolderContents(driveId, folderId, params),
    enabled: !!driveId,
    placeholderData: keepPreviousData,
  });
}

export function useTrash(driveId: string, page = 1, pageSize = 50) {
  return useQuery({
    queryKey: folderKeys.trash(driveId, page),
    queryFn: () => folderService.listTrash(driveId, page, pageSize),
    enabled: !!driveId,
    placeholderData: keepPreviousData,
  });
}

export function useGlobalTrash(params: GlobalTrashParams = {}) {
  return useQuery({
    queryKey: folderKeys.globalTrash(params),
    queryFn: () => trashService.listAllTrash(params),
    placeholderData: keepPreviousData,
  });
}

export function useAvailableMoveTargets(
  driveId: string,
  excludeFolderId?: string,
  enabled = true
) {
  return useQuery({
    queryKey: folderKeys.moveTargets(driveId, excludeFolderId),
    queryFn: () => folderService.getAvailableMoveTargets(driveId, excludeFolderId),
    enabled: !!driveId && enabled,
  });
}

export function useCreateFolder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driveId, request }: { driveId: string; request: CreateFolderRequest }) =>
      folderService.createFolder(driveId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
    },
  });
}

export function useUpdateFolder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      driveId,
      folderId,
      request,
    }: {
      driveId: string;
      folderId: string;
      request: UpdateFolderRequest;
    }) => folderService.updateFolder(driveId, folderId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
    },
  });
}

export function useMoveFolder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      driveId,
      folderId,
      targetParentFolderId,
    }: {
      driveId: string;
      folderId: string;
      targetParentFolderId: string;
    }) => folderService.moveFolder(driveId, folderId, { targetParentFolderId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
    },
  });
}

export function useSoftDeleteFolder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driveId, folderId }: { driveId: string; folderId: string }) =>
      folderService.softDeleteFolder(driveId, folderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
      queryClient.invalidateQueries({ queryKey: driveKeys.all });
    },
  });
}

export function useRestoreFolder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driveId, folderId }: { driveId: string; folderId: string }) =>
      folderService.restoreFolder(driveId, folderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
      queryClient.invalidateQueries({ queryKey: driveKeys.all });
    },
  });
}

export function usePermanentDeleteFolder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driveId, folderId }: { driveId: string; folderId: string }) =>
      folderService.permanentDeleteFolder(driveId, folderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
      queryClient.invalidateQueries({ queryKey: driveKeys.all });
    },
  });
}

export function useEmptyTrash() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (driveId: string) => folderService.emptyTrash(driveId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
      queryClient.invalidateQueries({ queryKey: driveKeys.all });
    },
  });
}

export function useBulkMove() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      driveId,
      ...request
    }: {
      driveId: string;
      fileIds: string[];
      folderIds: string[];
      targetFolderId: string;
    }) => folderService.bulkMove(driveId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
    },
  });
}

export function useBulkSoftDelete() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      driveId,
      ...request
    }: {
      driveId: string;
      fileIds: string[];
      folderIds: string[];
    }) => folderService.bulkSoftDelete(driveId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
      queryClient.invalidateQueries({ queryKey: driveKeys.all });
    },
  });
}
