import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { type ErrorHoundClientError, applyServerErrorsToForm } from "@/lib/errors";
import { createDriveSchema, type CreateDriveFormData } from "@/features/drives/schemas";
import { useCreateDrive, useUpdateDrive } from "@/features/drives/queries";
import type { DriveResponse } from "@/features/drives/types";

const GB = 1_073_741_824;

const DEFAULT_COLORS = [
  "#8B5CF6", "#3B82F6", "#10B981", "#F59E0B",
  "#EF4444", "#EC4899", "#6366F1", "#14B8A6",
];

export function useUpsertDrive(drive: DriveResponse | null, onClose: () => void) {
  const isEditing = !!drive;
  const createDrive = useCreateDrive();
  const updateDrive = useUpdateDrive();

  const form = useForm<CreateDriveFormData>({
    resolver: zodResolver(createDriveSchema),
    defaultValues: {
      name: drive?.name ?? "",
      color: drive?.color ?? DEFAULT_COLORS[Math.floor(Math.random() * DEFAULT_COLORS.length)],
      allocatedStorageGb: drive ? drive.allocatedStorageBytes / GB : 1,
    },
  });

  const onSubmit = async (data: CreateDriveFormData) => {
    try {
      if (isEditing) {
        await updateDrive.mutateAsync({
          driveId: drive.id,
          request: {
            name: data.name !== drive.name ? data.name : undefined,
            color: data.color !== drive.color ? data.color : undefined,
          },
        });
        toast.success("Drive updated successfully");
      } else {
        await createDrive.mutateAsync({
          name: data.name,
          color: data.color,
          allocatedStorageBytes: data.allocatedStorageGb * GB,
        });
        toast.success("Drive created successfully");
      }
      onClose();
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      if (!applyServerErrorsToForm(ehError, form.setError)) {
        toast.error(ehError.message || `Failed to ${isEditing ? "update" : "create"} drive`);
      }
    }
  };

  return {
    form,
    isEditing,
    isSubmitting: form.formState.isSubmitting,
    onSubmit: form.handleSubmit(onSubmit),
    defaultColors: DEFAULT_COLORS,
  };
}
