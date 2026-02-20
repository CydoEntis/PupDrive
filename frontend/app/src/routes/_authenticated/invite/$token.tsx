import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2, Check, X } from "lucide-react";
import { toast } from "sonner";
import { useInviteDetails, useAcceptInvite, useDeclineInvite } from "@/features/invites/queries";
import { type ErrorHoundClientError } from "@/lib/errors";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/invite/$token")({
  component: InvitePage,
});

function InvitePage() {
  const { token } = Route.useParams();
  const navigate = useNavigate();
  const { data: invite, isLoading, error } = useInviteDetails(token);
  const acceptInvite = useAcceptInvite();
  const declineInvite = useDeclineInvite();

  const handleAccept = async () => {
    try {
      await acceptInvite.mutateAsync(token);
      toast.success("Invite accepted! You are now a member.");
      navigate({ to: "/drives" });
    } catch (err) {
      const ehError = err as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to accept invite");
    }
  };

  const handleDecline = async () => {
    try {
      await declineInvite.mutateAsync(token);
      toast.success("Invite declined.");
      navigate({ to: "/drives" });
    } catch (err) {
      const ehError = err as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to decline invite");
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-md flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !invite) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-md">
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-destructive">
              This invite is invalid or has expired.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isExpired = new Date(invite.expiresAt) < new Date();

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <div
              className="h-12 w-12 rounded-full mx-auto"
              style={{ backgroundColor: invite.driveColor }}
            />
          </div>
          <CardTitle>Drive Invite</CardTitle>
          <CardDescription>
            {invite.inviterName || invite.inviterEmail} has invited you to join
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-3">
          <h2 className="text-xl font-bold">{invite.driveName}</h2>
          <Badge>{invite.role}</Badge>
          {isExpired && (
            <p className="text-sm text-destructive">This invite has expired.</p>
          )}
        </CardContent>
        {!isExpired && invite.status === "Pending" && (
          <CardFooter className="flex gap-2 justify-center">
            <Button
              variant="outline"
              onClick={handleDecline}
              disabled={declineInvite.isPending}
            >
              {declineInvite.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <X className="mr-2 h-4 w-4" />
              )}
              Decline
            </Button>
            <Button onClick={handleAccept} disabled={acceptInvite.isPending}>
              {acceptInvite.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Check className="mr-2 h-4 w-4" />
              )}
              Accept
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
