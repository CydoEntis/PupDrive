import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrorsToForm, isRateLimitError, type ErrorHoundClientError } from "@/lib/errors";
import { useSetPassword } from "@/features/auth/queries.password";
import { setPasswordSchema, type SetPasswordFormData } from "@/features/auth/schemas";

export function useSetPasswordForm() {
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const setPasswordMutation = useSetPassword();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SetPasswordFormData>({
    resolver: zodResolver(setPasswordSchema),
  });

  const onSubmit = async (data: SetPasswordFormData) => {
    try {
      await setPasswordMutation.mutateAsync({
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword,
      });
      toast.success("Password set successfully! You can now log in with email and password.");
      reset();
    } catch (error) {
      const ehError = error as ErrorHoundClientError;

      if (isRateLimitError(ehError)) {
        toast.error(ehError.message || "Too many attempts. Please try again later.");
        throw error;
      }

      if (!applyServerErrorsToForm(ehError, setError)) {
        toast.error(ehError.message || "Failed to set password. Please try again.");
      }
      throw error;
    }
  };

  return {
    register,
    handleSubmit,
    errors,
    isSubmitting,
    onSubmit,
    visibility: {
      showNewPassword,
      toggleNewPassword: () => setShowNewPassword((v) => !v),
      showConfirmPassword,
      toggleConfirmPassword: () => setShowConfirmPassword((v) => !v),
    },
  };
}
