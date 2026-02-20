import { useState, useRef } from "react";
import { Loader2, Upload, Trash2, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface AvatarUploadProps {
  currentAvatarUrl?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  onUpload: (file: File) => Promise<void>;
  onDelete: () => Promise<void>;
  isUploading?: boolean;
  isDeleting?: boolean;
}

export function AvatarUpload({
  currentAvatarUrl,
  firstName,
  lastName,
  onUpload,
  onDelete,
  isUploading = false,
  isDeleting = false,
}: AvatarUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getInitials = () => {
    const first = firstName?.trim() || "";
    const last = lastName?.trim() || "";

    if (first && last) {
      return `${first[0]}${last[0]}`.toUpperCase();
    } else if (first) {
      return first.substring(0, 2).toUpperCase();
    } else if (last) {
      return last.substring(0, 2).toUpperCase();
    }

    return <User className="h-8 w-8" />;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
    if (!validTypes.includes(file.type)) {
      toast.error("File must be a valid image (JPEG, PNG, GIF, or WebP)");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);

    try {
      await onUpload(file);
      setPreview(null);
      toast.success("Avatar uploaded successfully!");
    } catch (error) {
      setPreview(null);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDelete = async () => {
    try {
      await onDelete();
      setPreview(null);
      toast.success("Avatar deleted successfully!");
    } catch (error) {}
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const avatarUrl = preview || currentAvatarUrl;
  const hasAvatar = Boolean(avatarUrl);

  return (
    <div className="flex items-center gap-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
        onChange={handleFileChange}
        className="hidden"
        disabled={isUploading || isDeleting}
      />

      <Avatar className="h-16 w-16 rounded-2xl">
        <AvatarImage src={avatarUrl || undefined} alt="Profile avatar" />
        <AvatarFallback className="text-xl bg-primary/10 text-primary rounded-2xl">{getInitials()}</AvatarFallback>
      </Avatar>

      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleUploadClick}
            disabled={isUploading || isDeleting}
          >
            {isUploading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            Change Avatar
          </Button>
          {hasAvatar && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              disabled={isUploading || isDeleting}
              className="text-destructive hover:text-destructive"
            >
              {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">JPG, PNG or GIF. Max 5MB.</p>
      </div>
    </div>
  );
}
