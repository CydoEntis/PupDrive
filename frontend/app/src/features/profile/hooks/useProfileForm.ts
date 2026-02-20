import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrorsToForm, isRateLimitError, type ErrorHoundClientError } from "@/lib/errors";
import { useAuthStore } from "@/stores/auth.store";
import { useProfile, useUpdateProfile, useUploadAvatar, useDeleteAvatar } from "@/features/profile/queries";
import { profileSchema, type ProfileFormData } from "@/features/profile/schemas";

export function useProfileForm() {
  const [isEditing, setIsEditing] = useState(false);
  const { user: storeUser } = useAuthStore();
  const { data: profileData } = useProfile();
  const user = profileData ?? storeUser;
  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();
  const deleteAvatar = useDeleteAvatar();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
    },
  });

  useEffect(() => {
    if (user && isEditing) {
      reset({
        firstName: user.firstName ?? "",
        lastName: user.lastName ?? "",
      });
    }
  }, [user, isEditing, reset]);

  const onSubmit = async (data: ProfileFormData) => {
    try {
      await updateProfile.mutateAsync({
        firstName: data.firstName || undefined,
        lastName: data.lastName || undefined,
      });
      toast.success("Profile updated successfully!");
      setIsEditing(false);
    } catch (error) {
      const ehError = error as ErrorHoundClientError;

      if (isRateLimitError(ehError)) {
        toast.error(ehError.message || "Too many attempts. Please try again later.");
        return;
      }

      if (!applyServerErrorsToForm(ehError, setError)) {
        toast.error(ehError.message || "Failed to update profile. Please try again.");
      }
    }
  };

  const fullName = user ? [user.firstName, user.lastName].filter(Boolean).join(" ") || "User" : "User";

  return {
    user,
    fullName,
    isEditing,
    setIsEditing,
    register,
    handleSubmit,
    errors,
    isSubmitting,
    onSubmit,
    avatar: {
      onUpload: async (file: File) => {
        await uploadAvatar.mutateAsync(file);
      },
      onDelete: () => deleteAvatar.mutateAsync(),
      isUploading: uploadAvatar.isPending,
      isDeleting: deleteAvatar.isPending,
    },
  };
}
