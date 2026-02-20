import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { driveService } from "./services";
import type { GetDrivesParams, CreateDriveRequest, UpdateDriveRequest } from "./types";

export const driveKeys = {
  all: ["drives"] as const,
  lists: () => [...driveKeys.all, "list"] as const,
  list: (params: GetDrivesParams) => [...driveKeys.lists(), params] as const,
  details: () => [...driveKeys.all, "detail"] as const,
  detail: (id: string) => [...driveKeys.details(), id] as const,
  recent: () => [...driveKeys.all, "recent"] as const,
};

export function useDrives(params: GetDrivesParams = {}) {
  return useQuery({
    queryKey: driveKeys.list(params),
    queryFn: () => driveService.listDrives(params),
    placeholderData: keepPreviousData,
  });
}

export function useDriveDetails(driveId: string) {
  return useQuery({
    queryKey: driveKeys.detail(driveId),
    queryFn: () => driveService.getDriveDetails(driveId),
    enabled: !!driveId,
  });
}

export function useRecentDrives() {
  return useQuery({
    queryKey: driveKeys.recent(),
    queryFn: () => driveService.getRecentDrives(),
  });
}

export function useCreateDrive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateDriveRequest) => driveService.createDrive(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: driveKeys.all });
    },
  });
}

export function useUpdateDrive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driveId, request }: { driveId: string; request: UpdateDriveRequest }) =>
      driveService.updateDrive(driveId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: driveKeys.all });
    },
  });
}

export function useDeleteDrive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (driveId: string) => driveService.deleteDrive(driveId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: driveKeys.all });
    },
  });
}
