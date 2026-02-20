import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { isValidationError, isRateLimitError, isConflictError, ErrorCodes, type ErrorHoundClientError } from "@/lib/errors";
import { useAuthStore } from "@/stores/auth.store";
import { useProfile } from "@/features/profile/queries";
import { useChangeEmail } from "@/features/auth/queries.password";
import { changeEmailSchema, type ChangeEmailFormData } from "@/features/auth/schemas";

export function useChangeEmailForm() {
  const { user: storeUser } = useAuthStore();
  const { data: profileData } = useProfile();
  const user = profileData ?? storeUser;
  const changeEmail = useChangeEmail();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangeEmailFormData>({
    resolver: zodResolver(changeEmailSchema),
  });

  const onSubmit = async (data: ChangeEmailFormData) => {
    if (data.newEmail.toLowerCase() === user?.email?.toLowerCase()) {
      setError("newEmail", { message: "New email must be different from your current email" });
      return;
    }
    try {
      await changeEmail.mutateAsync({ newEmail: data.newEmail, password: data.password });
      toast.success(`Verification email sent to ${data.newEmail}. Check that inbox and click the link to confirm.`);
      reset();
    } catch (error) {
      const ehError = error as ErrorHoundClientError;

      if (ehError.code === ErrorCodes.PASSWORD_NOT_SET) {
        toast.error(
          "You must set a password before you can change your email. Please use the Password section below to set one.",
        );
        return;
      }

      if (isRateLimitError(ehError)) {
        toast.error(ehError.message || "Too many attempts. Please try again later.");
        return;
      }

      if (isConflictError(ehError)) {
        setError("newEmail", { type: "server", message: "Unable to use this email. Please try a different one." });
        return;
      }

      if (ehError.code === ErrorCodes.INCORRECT_PASSWORD) {
        setError("password", { type: "server", message: "Incorrect password." });
        return;
      }

      if (isValidationError(ehError)) {
        const details = ehError.details as Record<string, string[]>;
        if (details.password || details.Password) {
          setError("password", { type: "server", message: "Password is required." });
        }
        if (details.newEmail || details.NewEmail) {
          const msgs = details.newEmail || details.NewEmail;
          setError("newEmail", { type: "server", message: Array.isArray(msgs) ? msgs[0] : msgs });
        }
        return;
      }

      toast.error(ehError.message || "Failed to send verification email. Please try again.");
    }
  };

  return {
    user,
    register,
    handleSubmit,
    errors,
    isSubmitting,
    onSubmit,
  };
}
