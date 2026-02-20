import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrorsToForm, isConflictError, isRateLimitError, type ErrorHoundClientError } from "@/lib/errors";
import { useNavigate } from "@tanstack/react-router";
import { useRegister } from "@/features/auth/queries";
import { useAuthStore } from "@/stores/auth.store";
import { registerSchema, type RegisterFormData } from "@/features/auth/schemas";
import { OAUTH_PROVIDERS } from "@/lib/constants";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5135";

export function useRegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const register = useRegister();
  const navigate = useNavigate();

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await register.mutateAsync({
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword,
        firstName: data.firstName,
        lastName: data.lastName,
      });

      if (!useAuthStore.getState().isAuthenticated) {
        toast.info("Account created! Check your email for a verification link before signing in.", { duration: 6000 });
        navigate({ to: "/login" });
        return;
      }

      toast.success("Account created successfully!");
    } catch (error) {
      const ehError = error as ErrorHoundClientError;

      if (isConflictError(ehError)) {
        form.setError("email", { type: "server", message: "Unable to register with this email. Please try a different one or sign in." });
        return;
      }

      if (isRateLimitError(ehError)) {
        toast.error(ehError.message || "Too many attempts. Please try again later.");
        return;
      }

      if (!applyServerErrorsToForm(ehError, form.setError)) {
        toast.error(ehError.message || "Registration failed. Please try again.");
      }
    }
  };

  const handleOAuthLogin = (provider: (typeof OAUTH_PROVIDERS)[keyof typeof OAUTH_PROVIDERS]) => {
    const returnUrl = encodeURIComponent(window.location.origin + "/auth/callback");
    window.location.href = `${API_URL}/api/auth/oauth/${provider}?returnUrl=${returnUrl}`;
  };

  return {
    form,
    onSubmit,
    handleOAuthLogin,
    showPassword,
    toggleShowPassword: () => setShowPassword((v) => !v),
    showConfirmPassword,
    toggleShowConfirmPassword: () => setShowConfirmPassword((v) => !v),
  };
}
