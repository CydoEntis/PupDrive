import { Pencil, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProfileForm } from "../hooks/useProfileForm";
import { AvatarUpload } from "./AvatarUpload";

export function ProfileSection() {
  const { user, isEditing, setIsEditing, register, handleSubmit, errors, isSubmitting, onSubmit, avatar } =
    useProfileForm();

  if (!user) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>Your public-facing profile information.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <AvatarUpload
          currentAvatarUrl={user.avatarUrl}
          firstName={user.firstName}
          lastName={user.lastName}
          onUpload={avatar.onUpload}
          onDelete={avatar.onDelete}
          isUploading={avatar.isUploading}
          isDeleting={avatar.isDeleting}
        />

        <div className="flex flex-col md:flex-row md:items-end gap-4">
          <div className="space-y-2 flex-1">
            <Label>Email</Label>
            <div className="flex items-center gap-2">
              <p className="text-sm">{user.email}</p>
              {user.requiresEmailVerification &&
                (user.isEmailVerified ? (
                  <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white text-xs">
                    Verified
                  </Badge>
                ) : (
                  <Badge variant="destructive" className="text-xs">
                    Not Verified
                  </Badge>
                ))}
            </div>
          </div>
          {user.roles.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium text-muted-foreground">Roles</Label>
              <div className="flex flex-wrap gap-1">
                {user.roles.map((role) => (
                  <Badge key={role} variant="secondary" className="text-xs">
                    {role}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First name</Label>
                <Input
                  id="firstName"
                  placeholder="Enter your first name"
                  {...register("firstName")}
                  disabled={isSubmitting}
                />
                {errors.firstName && (
                  <p className="text-sm text-destructive">{errors.firstName.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last name</Label>
                <Input
                  id="lastName"
                  placeholder="Enter your last name"
                  {...register("lastName")}
                  disabled={isSubmitting}
                />
                {errors.lastName && (
                  <p className="text-sm text-destructive">{errors.lastName.message}</p>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsEditing(false)} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-muted-foreground">First name</Label>
                  <p className="text-sm">{user.firstName || "Not set"}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-muted-foreground">Last name</Label>
                  <p className="text-sm">{user.lastName || "Not set"}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="shrink-0 ml-4" onClick={() => setIsEditing(true)}>
                <Pencil className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Edit</span>
              </Button>
            </div>
          </div>
        )}

      </CardContent>
    </Card>
  );
}
