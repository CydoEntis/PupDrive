import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { createFolderSchema, type CreateFolderFormData } from "@/features/folders/schemas";
import { useCreateFolder, useUpdateFolder } from "@/features/folders/queries";
import type { FolderResponse } from "@/features/folders/types";
import { type ErrorHoundClientError, applyServerErrorsToForm } from "@/lib/errors";

const DEFAULT_COLORS = [
  "#8B5CF6", "#3B82F6", "#10B981", "#F59E0B",
  "#EF4444", "#EC4899", "#6366F1", "#14B8A6",
];

interface UpsertFolderModalProps {
  open: boolean;
  onClose: () => void;
  driveId: string;
  parentFolderId?: string;
  folder?: FolderResponse | null;
}

export function UpsertFolderModal({ open, onClose, driveId, parentFolderId, folder }: UpsertFolderModalProps) {
  const isEditing = !!folder;
  const createFolder = useCreateFolder();
  const updateFolder = useUpdateFolder();

  const form = useForm<CreateFolderFormData>({
    resolver: zodResolver(createFolderSchema),
    defaultValues: {
      name: folder?.name ?? "",
      color: folder?.color ?? DEFAULT_COLORS[Math.floor(Math.random() * DEFAULT_COLORS.length)],
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        name: folder?.name ?? "",
        color: folder?.color ?? DEFAULT_COLORS[Math.floor(Math.random() * DEFAULT_COLORS.length)],
      });
    }
  }, [open, folder]);

  const onSubmit = async (data: CreateFolderFormData) => {
    try {
      if (isEditing) {
        await updateFolder.mutateAsync({
          driveId,
          folderId: folder.id,
          request: {
            name: data.name !== folder.name ? data.name : undefined,
            color: data.color !== folder.color ? data.color : undefined,
          },
        });
        toast.success("Folder updated");
      } else {
        await createFolder.mutateAsync({
          driveId,
          request: {
            name: data.name,
            color: data.color,
            parentFolderId,
          },
        });
        toast.success("Folder created");
      }
      onClose();
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      if (!applyServerErrorsToForm(ehError, form.setError)) {
        toast.error(ehError.message || `Failed to ${isEditing ? "update" : "create"} folder`);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Folder" : "New Folder"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update folder name or color." : "Create a new folder."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Folder name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Color</FormLabel>
                  <div className="flex flex-wrap items-center gap-2">
                    {DEFAULT_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className="h-7 w-7 rounded-full border-2 transition-all cursor-pointer shrink-0"
                        style={{
                          backgroundColor: color,
                          borderColor: field.value === color ? "var(--foreground)" : "transparent",
                          transform: field.value === color ? "scale(1.15)" : "scale(1)",
                        }}
                        onClick={() => field.onChange(color)}
                      />
                    ))}
                    <FormControl>
                      <Input
                        type="color"
                        className="h-7 w-10 p-0 border-0 cursor-pointer"
                        {...field}
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={form.formState.isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditing ? "Save" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
