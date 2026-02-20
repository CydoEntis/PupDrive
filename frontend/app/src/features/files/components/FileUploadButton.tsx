import { useRef, useState } from "react";
import { Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useUploadFile } from "@/features/files/queries";
import { type ErrorHoundClientError } from "@/lib/errors";

interface FileUploadButtonProps {
  driveId: string;
  folderId?: string;
}

export function FileUploadButton({ driveId, folderId }: FileUploadButtonProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const uploadFile = useUploadFile();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    let successCount = 0;
    let failCount = 0;

    for (const file of Array.from(files)) {
      try {
        await uploadFile.mutateAsync({ driveId, file, folderId });
        successCount++;
      } catch (error) {
        failCount++;
        const ehError = error as ErrorHoundClientError;
        toast.error(`Failed to upload "${file.name}": ${ehError.message || "Unknown error"}`);
      }
    }

    if (successCount > 0) {
      toast.success(`${successCount} file${successCount !== 1 ? "s" : ""} uploaded`);
    }

    setUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
      <Button onClick={() => fileInputRef.current?.click()} disabled={uploading}>
        {uploading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Upload className="mr-2 h-4 w-4" />
        )}
        Upload
      </Button>
    </>
  );
}
