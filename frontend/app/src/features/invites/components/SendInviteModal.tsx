import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSendInvite } from "@/features/invites/queries";
import { type ErrorHoundClientError, applyServerErrorsToForm } from "@/lib/errors";
import { DRIVE_ROLES } from "@/lib/constants";

const sendInviteSchema = z.object({
  invitedUserEmail: z.string().email("Must be a valid email address"),
  role: z.enum([DRIVE_ROLES.MANAGER, DRIVE_ROLES.MEMBER]),
});

type SendInviteFormData = z.infer<typeof sendInviteSchema>;

interface SendInviteModalProps {
  open: boolean;
  onClose: () => void;
  driveId: string;
}

export function SendInviteModal({ open, onClose, driveId }: SendInviteModalProps) {
  const sendInvite = useSendInvite();

  const form = useForm<SendInviteFormData>({
    resolver: zodResolver(sendInviteSchema),
    defaultValues: {
      invitedUserEmail: "",
      role: DRIVE_ROLES.MEMBER,
    },
  });

  const onSubmit = async (data: SendInviteFormData) => {
    try {
      await sendInvite.mutateAsync({
        driveId,
        invitedUserEmail: data.invitedUserEmail,
        role: data.role,
      });
      toast.success(`Invite sent to ${data.invitedUserEmail}`);
      form.reset();
      onClose();
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      if (!applyServerErrorsToForm(ehError, form.setError)) {
        toast.error(ehError.message || "Failed to send invite");
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) { form.reset(); onClose(); } }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Invite Member</DialogTitle>
          <DialogDescription>Send an invite to join this drive.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="invitedUserEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="user@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={DRIVE_ROLES.MANAGER}>Manager</SelectItem>
                      <SelectItem value={DRIVE_ROLES.MEMBER}>Member</SelectItem>
                    </SelectContent>
                  </Select>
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
                Send Invite
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
