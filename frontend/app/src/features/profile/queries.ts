import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { profileService } from "./services";
import { useAuthStore } from "@/stores/auth.store";
import type { UpdateProfileRequest } from "./types";
import { authKeys } from "../auth/queries";

export const profileKeys = {
  profile: ["profile"] as const,
};

export function useProfile() {
  const { accessToken, isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: profileKeys.profile,
    queryFn: () => profileService.getProfile(),
    enabled: isAuthenticated && !!accessToken,
    staleTime: 1000 * 60 * 5,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { setUser, user: currentUser } = useAuthStore();

  return useMutation({
    mutationFn: (data: UpdateProfileRequest) => profileService.updateProfile(data),
    onSuccess: (profile) => {
      if (currentUser) {
        setUser({
          ...currentUser,
          firstName: profile.firstName,
          lastName: profile.lastName,
          avatarUrl: profile.avatarUrl,
        });
      }
      queryClient.invalidateQueries({ queryKey: authKeys.me });
      queryClient.invalidateQueries({ queryKey: profileKeys.profile });
    },
  });
}

export function useResendVerificationEmail() {
  return useMutation({
    mutationFn: () => profileService.resendVerificationEmail(),
  });
}

export function useUploadAvatar() {
  const queryClient = useQueryClient();
  const { setUser, user: currentUser } = useAuthStore();

  return useMutation({
    mutationFn: (file: File) => profileService.uploadAvatar(file),
    onSuccess: async (data) => {
      if (currentUser) {
        setUser({
          ...currentUser,
          avatarUrl: data.url,
        });
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: authKeys.me }),
        queryClient.invalidateQueries({ queryKey: profileKeys.profile }),
      ]);
      await queryClient.refetchQueries({ queryKey: profileKeys.profile });
    },
  });
}

export function useDeleteAvatar() {
  const queryClient = useQueryClient();
  const { setUser, user: currentUser } = useAuthStore();

  return useMutation({
    mutationFn: () => profileService.deleteAvatar(),
    onSuccess: async () => {
      if (currentUser) {
        setUser({
          ...currentUser,
          avatarUrl: null,
        });
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: authKeys.me }),
        queryClient.invalidateQueries({ queryKey: profileKeys.profile }),
      ]);
      await queryClient.refetchQueries({ queryKey: profileKeys.profile });
    },
  });
}

export function useDeleteAccount() {
  const { clearAuth } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => profileService.deleteAccount(),
    onSuccess: () => {
      clearAuth();
      queryClient.clear();
      window.location.href = "/login";
    },
  });
}
