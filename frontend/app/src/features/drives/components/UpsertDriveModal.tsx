import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { useUpsertDrive } from "@/features/drives/hooks/useUpsertDrive";
import type { DriveResponse } from "@/features/drives/types";

interface UpsertDriveModalProps {
  open: boolean;
  onClose: () => void;
  drive: DriveResponse | null;
}

export function UpsertDriveModal({ open, onClose, drive }: UpsertDriveModalProps) {
  const { form, isEditing, isSubmitting, onSubmit, defaultColors } = useUpsertDrive(drive, onClose);

  useEffect(() => {
    if (open) {
      const GB = 1_073_741_824;
      form.reset({
        name: drive?.name ?? "",
        color: drive?.color ?? defaultColors[Math.floor(Math.random() * defaultColors.length)],
        allocatedStorageGb: drive ? drive.allocatedStorageBytes / GB : 1,
      });
    }
  }, [open, drive]);

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Drive" : "Create Drive"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update your drive's name or color."
              : "Create a new drive to store and share files."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={onSubmit} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="My Drive" {...field} />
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
                    {defaultColors.map((color) => (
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

            {!isEditing && (
              <FormField
                control={form.control}
                name="allocatedStorageGb"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Storage Allocation</FormLabel>
                    <div className="flex items-center gap-2">
                      <FormControl>
                        <Input
                          type="number"
                          min={1}
                          step={1}
                          className="w-24"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <Label className="text-muted-foreground">GB</Label>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditing ? "Save Changes" : "Create Drive"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
