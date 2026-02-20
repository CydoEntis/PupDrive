import {
  useMutation,
  useQuery,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { memberService } from "./services";
import type { ChangeRoleRequest } from "./types";
import { driveKeys } from "@/features/drives/queries";

export const memberKeys = {
  all: ["members"] as const,
  list: (driveId: string, page?: number, searchTerm?: string) =>
    [...memberKeys.all, driveId, page, searchTerm] as const,
};

export function useMembers(
  driveId: string,
  page = 1,
  pageSize = 20,
  searchTerm?: string,
) {
  return useQuery({
    queryKey: memberKeys.list(driveId, page, searchTerm),
    queryFn: () => memberService.listMembers(driveId, page, pageSize, searchTerm),
    enabled: !!driveId,
    placeholderData: keepPreviousData,
  });
}

export function useChangeRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      driveId,
      userId,
      request,
    }: {
      driveId: string;
      userId: string;
      request: ChangeRoleRequest;
    }) => memberService.changeRole(driveId, userId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: memberKeys.all });
    },
  });
}

export function useRemoveMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driveId, userId }: { driveId: string; userId: string }) =>
      memberService.removeMember(driveId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: memberKeys.all });
    },
  });
}

export function useLeaveDrive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (driveId: string) => memberService.leaveDrive(driveId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: memberKeys.all });
      queryClient.invalidateQueries({ queryKey: driveKeys.all });
    },
  });
}
