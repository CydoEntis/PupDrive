import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrorsToForm, isRateLimitError, ErrorCodes, type ErrorHoundClientError } from "@/lib/errors";
import { useChangePassword } from "@/features/auth/queries.password";
import { changePasswordSchema, type ChangePasswordFormData } from "@/features/auth/schemas";

export function useChangePasswordForm() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const changePasswordMutation = useChangePassword();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (data: ChangePasswordFormData) => {
    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword,
      });
      toast.success("Password changed successfully!");
      reset();
    } catch (error) {
      const ehError = error as ErrorHoundClientError;

      if (ehError.code === ErrorCodes.INCORRECT_PASSWORD) {
        setError("currentPassword", { type: "server", message: "Incorrect password." });
        return;
      }

      if (isRateLimitError(ehError)) {
        toast.error(ehError.message || "Too many attempts. Please try again later.");
        return;
      }

      if (!applyServerErrorsToForm(ehError, setError)) {
        toast.error(ehError.message || "Failed to change password. Please try again.");
      }
    }
  };

  return {
    register,
    handleSubmit,
    errors,
    isSubmitting,
    onSubmit,
    visibility: {
      showCurrentPassword,
      toggleCurrentPassword: () => setShowCurrentPassword((v) => !v),
      showNewPassword,
      toggleNewPassword: () => setShowNewPassword((v) => !v),
      showConfirmPassword,
      toggleConfirmPassword: () => setShowConfirmPassword((v) => !v),
    },
  };
}
