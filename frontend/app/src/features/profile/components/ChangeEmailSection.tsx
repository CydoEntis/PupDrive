import { Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useChangeEmailForm } from "../hooks/useChangeEmailForm";

export function ChangeEmailSection() {
  const { user, register, handleSubmit, errors, isSubmitting, onSubmit } = useChangeEmailForm();

  if (!user) return null;

  if (!user.hasPassword) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Change Email
          </CardTitle>
          <CardDescription>Update your email address. A verification link will be sent to confirm.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            To change your email address, you must first set a password for your account.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Change Email
        </CardTitle>
        <CardDescription>Update your email address. A verification link will be sent to confirm.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="newEmail">New email address</Label>
              <Input
                id="newEmail"
                type="email"
                placeholder="Enter your new email"
                {...register("newEmail")}
                disabled={isSubmitting}
              />
              {errors.newEmail && <p className="text-sm text-destructive">{errors.newEmail.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Current password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your current password"
                {...register("password")}
                disabled={isSubmitting}
              />
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                "Send verification email"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
