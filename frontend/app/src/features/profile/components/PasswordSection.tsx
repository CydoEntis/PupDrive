import { Eye, EyeOff } from "lucide-react";
import { useAuthStore } from "@/stores/auth.store";
import { useProfile } from "@/features/profile/queries";
import { useChangePasswordForm } from "../hooks/useChangePasswordForm";
import { useSetPasswordForm } from "../hooks/useSetPasswordForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function PasswordToggle({
  show,
  onToggle,
  disabled,
}: {
  show: boolean;
  onToggle: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
      onClick={onToggle}
      disabled={disabled}
    >
      {show ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
      <span className="sr-only">{show ? "Hide password" : "Show password"}</span>
    </Button>
  );
}

export function PasswordSection() {
  const { user: storeUser } = useAuthStore();
  const { data: profileData } = useProfile();
  const user = profileData ?? storeUser;

  if (!user) return null;

  if (user.hasPassword) {
    return <ChangePasswordForm />;
  }

  return <SetPasswordForm />;
}

function ChangePasswordForm() {
  const {
    register,
    handleSubmit,
    errors,
    isSubmitting,
    onSubmit,
    visibility,
  } = useChangePasswordForm();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Security</CardTitle>
        <CardDescription>Manage your password to keep your account secure.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="currentPassword">Current password</Label>
            <div className="relative">
              <Input
                id="currentPassword"
                type={visibility.showCurrentPassword ? "text" : "password"}
                placeholder="Enter current password"
                className="pr-10"
                {...register("currentPassword")}
                disabled={isSubmitting}
              />
              <PasswordToggle show={visibility.showCurrentPassword} onToggle={visibility.toggleCurrentPassword} disabled={isSubmitting} />
            </div>
            {errors.currentPassword && (
              <p className="text-sm text-destructive">{errors.currentPassword.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">New password</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={visibility.showNewPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  className="pr-10"
                  {...register("newPassword")}
                  disabled={isSubmitting}
                />
                <PasswordToggle show={visibility.showNewPassword} onToggle={visibility.toggleNewPassword} disabled={isSubmitting} />
              </div>
              {errors.newPassword && (
                <p className="text-sm text-destructive">{errors.newPassword.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={visibility.showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm new password"
                  className="pr-10"
                  {...register("confirmPassword")}
                  disabled={isSubmitting}
                />
                <PasswordToggle show={visibility.showConfirmPassword} onToggle={visibility.toggleConfirmPassword} disabled={isSubmitting} />
              </div>
              {errors.confirmPassword && (
                <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Updating..." : "Update Password"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function SetPasswordForm() {
  const {
    register,
    handleSubmit,
    errors,
    isSubmitting,
    onSubmit,
    visibility,
  } = useSetPasswordForm();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Set Password</CardTitle>
        <CardDescription>Add a password to your account so you can log in with email and password.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="setNewPassword">New password</Label>
              <div className="relative">
                <Input
                  id="setNewPassword"
                  type={visibility.showNewPassword ? "text" : "password"}
                  placeholder="Enter password (min. 8 characters)"
                  className="pr-10"
                  {...register("newPassword")}
                  disabled={isSubmitting}
                />
                <PasswordToggle show={visibility.showNewPassword} onToggle={visibility.toggleNewPassword} disabled={isSubmitting} />
              </div>
              {errors.newPassword && (
                <p className="text-sm text-destructive">{errors.newPassword.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="setConfirmPassword">Confirm password</Label>
              <div className="relative">
                <Input
                  id="setConfirmPassword"
                  type={visibility.showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm password"
                  className="pr-10"
                  {...register("confirmPassword")}
                  disabled={isSubmitting}
                />
                <PasswordToggle show={visibility.showConfirmPassword} onToggle={visibility.toggleConfirmPassword} disabled={isSubmitting} />
              </div>
              {errors.confirmPassword && (
                <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Setting password..." : "Set Password"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
