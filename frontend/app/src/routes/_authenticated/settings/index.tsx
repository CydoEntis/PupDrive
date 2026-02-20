import { createFileRoute } from "@tanstack/react-router";
import { useAuthStore } from "@/stores/auth.store";
import { useProfile } from "@/features/profile/queries";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { ProfileSection } from "@/features/profile/components/ProfileSection";
import { EmailVerificationCard } from "@/features/profile/components/EmailVerificationCard";
import { ChangeEmailSection } from "@/features/profile/components/ChangeEmailSection";
import { PasswordSection } from "@/features/profile/components/PasswordSection";
import { LinkedAccountsSection } from "@/features/profile/components/LinkedAccountsSection";
import { SecuritySection } from "@/features/profile/components/SecuritySection";
import { DeleteAccountSection } from "@/features/profile/components/DeleteAccountSection";

export const Route = createFileRoute("/_authenticated/settings/")({
  component: SettingsPage,
});

function SettingsSectionSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </CardContent>
    </Card>
  );
}

function SettingsPageSkeleton() {
  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 sm:py-8 max-w-5xl">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-5 w-80" />
      </div>
      <Card>
        <div className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <Skeleton className="h-16 w-16 rounded-full shrink-0" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      </Card>
      <SettingsSectionSkeleton />
      <SettingsSectionSkeleton />
      <SettingsSectionSkeleton />
    </div>
  );
}

function SettingsPage() {
  const { user: storeUser } = useAuthStore();
  const { data: profileData, isLoading } = useProfile();
  const user = profileData ?? storeUser;

  if (!user && isLoading) return <SettingsPageSkeleton />;
  if (!user) return null;

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 sm:py-8 max-w-5xl">
      <div className="mb-2">
        <h1 className="text-3xl font-bold tracking-tight">Account Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your profile and account preferences.</p>
      </div>

      <ProfileSection />
      {user.hasPassword && !storeUser?.isDemoAccount && <ChangeEmailSection />}
      {user.hasPassword && !storeUser?.isDemoAccount && <PasswordSection />}
      {user.requiresEmailVerification && !user.isEmailVerified && <EmailVerificationCard />}
      <LinkedAccountsSection />
      <SecuritySection />
      {!storeUser?.isDemoAccount && <DeleteAccountSection />}
    </div>
  );
}
