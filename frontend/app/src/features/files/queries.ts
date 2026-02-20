import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fileService } from "./services";
import type { RenameFileRequest } from "./types";
import { folderKeys } from "@/features/folders/queries";
import { driveKeys } from "@/features/drives/queries";

export const fileKeys = {
  all: ["files"] as const,
};

export function useUploadFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      driveId,
      file,
      folderId,
    }: {
      driveId: string;
      file: File;
      folderId?: string;
    }) => fileService.uploadFile(driveId, file, folderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
      queryClient.invalidateQueries({ queryKey: driveKeys.all });
    },
  });
}

export function useBulkUpload() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      driveId,
      files,
      folderId,
    }: {
      driveId: string;
      files: File[];
      folderId?: string;
    }) => fileService.bulkUpload(driveId, files, folderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
      queryClient.invalidateQueries({ queryKey: driveKeys.all });
    },
  });
}

export function useRenameFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      driveId,
      fileId,
      request,
    }: {
      driveId: string;
      fileId: string;
      request: RenameFileRequest;
    }) => fileService.renameFile(driveId, fileId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
    },
  });
}

export function useMoveFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      driveId,
      fileId,
      targetFolderId,
    }: {
      driveId: string;
      fileId: string;
      targetFolderId: string;
    }) => fileService.moveFile(driveId, fileId, { targetFolderId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
    },
  });
}

export function useSoftDeleteFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driveId, fileId }: { driveId: string; fileId: string }) =>
      fileService.softDeleteFile(driveId, fileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
      queryClient.invalidateQueries({ queryKey: driveKeys.all });
    },
  });
}

export function useRestoreFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driveId, fileId }: { driveId: string; fileId: string }) =>
      fileService.restoreFile(driveId, fileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
      queryClient.invalidateQueries({ queryKey: driveKeys.all });
    },
  });
}

export function usePermanentDeleteFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driveId, fileId }: { driveId: string; fileId: string }) =>
      fileService.permanentDeleteFile(driveId, fileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.all });
      queryClient.invalidateQueries({ queryKey: driveKeys.all });
    },
  });
}
