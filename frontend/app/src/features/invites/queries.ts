import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { inviteService } from "./services";
import type { SendInviteRequest } from "./types";
import { memberKeys } from "@/features/members/queries";
import { driveKeys } from "@/features/drives/queries";

export const inviteKeys = {
  all: ["invites"] as const,
  detail: (token: string) => [...inviteKeys.all, token] as const,
  driveInvites: (driveId: string) =>
    [...inviteKeys.all, "drive", driveId] as const,
};

export function useInviteDetails(token: string) {
  return useQuery({
    queryKey: inviteKeys.detail(token),
    queryFn: () => inviteService.getInviteDetails(token),
    enabled: !!token,
  });
}

export function useDriveInvites(driveId: string) {
  return useQuery({
    queryKey: inviteKeys.driveInvites(driveId),
    queryFn: () => inviteService.listDriveInvites(driveId),
    enabled: !!driveId,
  });
}

export function useSendInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: SendInviteRequest) =>
      inviteService.sendInvite(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inviteKeys.all });
    },
  });
}

export function useCancelInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      driveId,
      inviteId,
    }: {
      driveId: string;
      inviteId: string;
    }) => inviteService.cancelInvite(driveId, inviteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inviteKeys.all });
    },
  });
}

export function useResendInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      driveId,
      inviteId,
    }: {
      driveId: string;
      inviteId: string;
    }) => inviteService.resendInvite(driveId, inviteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inviteKeys.all });
    },
  });
}

export function useAcceptInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (token: string) => inviteService.acceptInvite(token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: memberKeys.all });
      queryClient.invalidateQueries({ queryKey: driveKeys.all });
    },
  });
}

export function useDeclineInvite() {
  return useMutation({
    mutationFn: (token: string) => inviteService.declineInvite(token),
  });
}
