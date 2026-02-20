import { toast } from "sonner";
import { Mail, Loader2 } from "lucide-react";
import { type ErrorHoundClientError } from "@/lib/errors";
import { useResendVerificationEmail } from "../queries";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function EmailVerificationCard() {
  const resendVerification = useResendVerificationEmail();

  const handleResend = async () => {
    try {
      await resendVerification.mutateAsync();
      toast.success("Verification email sent! Please check your inbox.");
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to send verification email");
    }
  };

  return (
    <Card className="border-yellow-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Email Verification
        </CardTitle>
        <CardDescription>
          Your email address is not verified. Please verify your email to access all features.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          onClick={handleResend}
          disabled={resendVerification.isPending}
          variant="outline"
        >
          {resendVerification.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Mail className="mr-2 h-4 w-4" />
              Resend Verification Email
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
