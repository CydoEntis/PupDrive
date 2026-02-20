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
import { renameFileSchema, type RenameFileFormData } from "@/features/folders/schemas";
import { useRenameFile } from "@/features/files/queries";
import type { FileItemResponse } from "@/features/folders/types";
import { type ErrorHoundClientError, applyServerErrorsToForm } from "@/lib/errors";

interface RenameFileModalProps {
  open: boolean;
  onClose: () => void;
  driveId: string;
  file: FileItemResponse | null;
}

export function RenameFileModal({ open, onClose, driveId, file }: RenameFileModalProps) {
  const renameFile = useRenameFile();

  const form = useForm<RenameFileFormData>({
    resolver: zodResolver(renameFileSchema),
    defaultValues: { name: file?.name ?? "" },
  });

  useEffect(() => {
    if (open && file) {
      form.reset({ name: file.name });
    }
  }, [open, file]);

  const onSubmit = async (data: RenameFileFormData) => {
    if (!file) return;
    try {
      await renameFile.mutateAsync({
        driveId,
        fileId: file.id,
        request: { name: data.name },
      });
      toast.success("File renamed");
      onClose();
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      if (!applyServerErrorsToForm(ehError, form.setError)) {
        toast.error(ehError.message || "Failed to rename file");
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rename File</DialogTitle>
          <DialogDescription>Enter a new name for this file.</DialogDescription>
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
                    <Input {...field} />
                  </FormControl>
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
                Rename
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
