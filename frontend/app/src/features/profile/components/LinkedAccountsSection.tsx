import { Eye, EyeOff, Loader2, Link as LinkIcon, Unlink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { GoogleIcon, DiscordIcon, GitHubIcon } from "@/features/auth/components";
import { useAuthStore } from "@/stores/auth.store";
import { useLinkedAccounts } from "../hooks/useLinkedAccounts";
import { useSetPasswordForm } from "../hooks/useSetPasswordForm";
import { OAUTH_PROVIDERS, OAUTH_PROVIDER_NAMES } from "@/lib/constants";

const OAUTH_PROVIDER_CONFIG = [
  { id: OAUTH_PROVIDERS.GOOGLE, name: OAUTH_PROVIDER_NAMES[OAUTH_PROVIDERS.GOOGLE], icon: GoogleIcon },
  { id: OAUTH_PROVIDERS.DISCORD, name: OAUTH_PROVIDER_NAMES[OAUTH_PROVIDERS.DISCORD], icon: DiscordIcon, iconClass: "text-[#5865F2]" },
  { id: OAUTH_PROVIDERS.GITHUB, name: OAUTH_PROVIDER_NAMES[OAUTH_PROVIDERS.GITHUB], icon: GitHubIcon },
] as const;

function SetPasswordDialog({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { user } = useAuthStore();
  const { register, handleSubmit, errors, isSubmitting, onSubmit: originalOnSubmit, visibility } = useSetPasswordForm();

  const onSubmit = async (data: Parameters<typeof originalOnSubmit>[0]) => {
    await originalOnSubmit(data);
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Set a password to continue</DialogTitle>
          <DialogDescription>
            You need a password before unlinking your last sign-in provider. You'll use{" "}
            <strong className="text-foreground">{user?.email}</strong> to log in.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="dialogNewPassword">New Password</Label>
            <div className="relative">
              <Input
                id="dialogNewPassword"
                type={visibility.showNewPassword ? "text" : "password"}
                placeholder="Enter password (min. 8 characters)"
                {...register("newPassword")}
                disabled={isSubmitting}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={visibility.toggleNewPassword}
                disabled={isSubmitting}
              >
                {visibility.showNewPassword ? (
                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Eye className="h-4 w-4 text-muted-foreground" />
                )}
              </Button>
            </div>
            {errors.newPassword && <p className="text-sm text-destructive">{errors.newPassword.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="dialogConfirmPassword">Confirm Password</Label>
            <div className="relative">
              <Input
                id="dialogConfirmPassword"
                type={visibility.showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                {...register("confirmPassword")}
                disabled={isSubmitting}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={visibility.toggleConfirmPassword}
                disabled={isSubmitting}
              >
                {visibility.showConfirmPassword ? (
                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Eye className="h-4 w-4 text-muted-foreground" />
                )}
              </Button>
            </div>
            {errors.confirmPassword && <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>}
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Setting password..." : "Set Password & Unlink"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function LinkedAccountsSection() {
  const {
    isLoading,
    linkingProvider,
    unlinkingProvider,
    isProviderLinked,
    getLinkedProviderInfo,
    handleLinkProvider,
    handleUnlinkProvider,
    showSetPasswordDialog,
    handlePasswordSetSuccess,
    handleSetPasswordDialogClose,
  } = useLinkedAccounts();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Linked Accounts</CardTitle>
        <CardDescription>Connect your account with external providers for easier sign-in.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-6 w-6 rounded-full" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <Skeleton className="h-8 w-20" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {OAUTH_PROVIDER_CONFIG.map((provider) => {
              const Icon = provider.icon;
              const isLinked = isProviderLinked(provider.id);
              const linkedInfo = getLinkedProviderInfo(provider.id);
              const isUnlinking = unlinkingProvider === provider.id;
              const isLinking = linkingProvider === provider.id;

              return (
                <div key={provider.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Icon className={`h-6 w-6 ${"iconClass" in provider ? provider.iconClass : ""}`} />
                    <div>
                      <p className="font-medium">{provider.name}</p>
                      {isLinked && linkedInfo?.providerEmail && (
                        <p className="text-sm text-muted-foreground">{linkedInfo.providerEmail}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isLinked ? (
                      <>
                        <Badge variant="secondary" className="bg-emerald-600 text-white hover:bg-emerald-600">
                          Connected
                        </Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUnlinkProvider(provider.id)}
                          disabled={isUnlinking}
                        >
                          {isUnlinking ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <>
                              <Unlink className="h-4 w-4 mr-1" />
                              Unlink
                            </>
                          )}
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleLinkProvider(provider.id)}
                        disabled={isLinking}
                      >
                        {isLinking ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <LinkIcon className="h-4 w-4 mr-1" />
                            Connect
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <SetPasswordDialog
          open={showSetPasswordDialog}
          onClose={handleSetPasswordDialogClose}
          onSuccess={handlePasswordSetSuccess}
        />
      </CardContent>
    </Card>
  );
}
