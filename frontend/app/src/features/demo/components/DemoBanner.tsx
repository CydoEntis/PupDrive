import { Link } from "@tanstack/react-router";
import { AlertCircle } from "lucide-react";
import { useAuthStore } from "@/stores/auth.store";

export function DemoBanner() {
  const user = useAuthStore((s) => s.user);

  if (!user?.isDemoAccount) return null;

  return (
    <div className="flex items-center justify-center gap-2 bg-amber-50 px-4 py-2 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
      <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
      <span>
        You're using a demo account. Data will be deleted after 24 hours.
      </span>
      <Link
        to="/register"
        className="font-medium underline underline-offset-2 hover:text-amber-700 dark:hover:text-amber-100"
      >
        Sign up for free
      </Link>
    </div>
  );
}
