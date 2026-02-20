import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authService } from "../auth/services";

export const sessionKeys = {
  sessions: ["auth", "sessions"] as const,
};

export function useSessions() {
  return useQuery({
    queryKey: sessionKeys.sessions,
    queryFn: () => authService.getSessions(),
  });
}

export function useRevokeOtherSessions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.revokeOtherSessions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.sessions });
    },
  });
}

export function useRevokeSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) => authService.revokeSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.sessions });
    },
  });
}
