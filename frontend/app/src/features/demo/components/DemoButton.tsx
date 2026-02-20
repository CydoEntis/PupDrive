import { Loader2, Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemoLogin } from "@/features/demo/queries";
import { type ErrorHoundClientError } from "@/lib/errors";

interface DemoButtonProps {
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}

export function DemoButton({ size = "lg", className }: DemoButtonProps) {
  const demoLogin = useDemoLogin();

  const handleClick = () => {
    demoLogin.mutate(undefined, {
      onError: (error) => {
        const ehError = error as unknown as ErrorHoundClientError;
        toast.error(ehError.message || "Failed to create demo account");
      },
    });
  };

  return (
    <Button
      variant="outline"
      size={size}
      onClick={handleClick}
      disabled={demoLogin.isPending}
      className={className}
    >
      {demoLogin.isPending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Setting up...
        </>
      ) : (
        <>
          <Play className="mr-2 h-4 w-4" />
          Try Demo
        </>
      )}
    </Button>
  );
}
