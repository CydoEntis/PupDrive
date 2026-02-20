import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { demoService } from "./services";
import { authService } from "@/features/auth/services";
import { profileService } from "@/features/profile/services";
import { useAuthStore } from "@/stores/auth.store";
import { authKeys } from "@/features/auth/queries";

export function useDemoLogin() {
  const navigate = useNavigate();
  const { setAuth, clearAuth } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { email, password } = await demoService.createDemo();
      const loginResponse = await authService.login({
        email,
        password,
        rememberMe: false,
      });
      return loginResponse;
    },
    onSuccess: async (response) => {
      try {
        setAuth(
          {
            id: "",
            email: "",
            firstName: null,
            lastName: null,
            avatarUrl: null,
            roles: [],
            isEmailVerified: false,
            hasPassword: true,
          },
          response.accessToken,
        );

        const [user, profile] = await Promise.all([
          authService.me(),
          profileService.getProfile(),
        ]);

        const fullUser = {
          ...user,
          firstName: profile.firstName,
          lastName: profile.lastName,
          avatarUrl: profile.avatarUrl,
        };

        setAuth(fullUser, response.accessToken);
        queryClient.invalidateQueries({ queryKey: authKeys.me });
        await new Promise((resolve) => setTimeout(resolve, 100));
        navigate({ to: "/dashboard" });
      } catch (error) {
        console.error("Failed to fetch user after demo login:", error);
        clearAuth();
        throw error;
      }
    },
  });
}
