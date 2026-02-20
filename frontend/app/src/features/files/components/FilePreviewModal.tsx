import { useState, useEffect, useCallback } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import type { FileItemResponse } from "@/features/folders/types";
import { fileService } from "@/features/files/services";
import { formatBytes, getFileIcon } from "@/features/files/utils";
import { type ErrorHoundClientError } from "@/lib/errors";

interface FilePreviewModalProps {
  open: boolean;
  onClose: () => void;
  driveId: string;
  file: FileItemResponse | null;
}

export function FilePreviewModal({ open, onClose, driveId, file }: FilePreviewModalProps) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const isImage = file?.mimeType.startsWith("image/") ?? false;

  useEffect(() => {
    if (!open || !file || !isImage) {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        setBlobUrl(null);
      }
      return;
    }

    let revoked = false;
    setLoading(true);

    fileService.downloadFile(driveId, file.id)
      .then((blob) => {
        if (revoked) return;
        const url = URL.createObjectURL(blob);
        setBlobUrl(url);
      })
      .catch(() => {
        if (!revoked) toast.error("Failed to load image preview");
      })
      .finally(() => {
        if (!revoked) setLoading(false);
      });

    return () => {
      revoked = true;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, file?.id, driveId, isImage]);

  const handleDownload = useCallback(async () => {
    if (!file) return;
    setDownloading(true);
    try {
      const blob = await fileService.downloadFile(driveId, file.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || "Failed to download file");
    } finally {
      setDownloading(false);
    }
  }, [driveId, file]);

  if (!file) return null;

  const Icon = getFileIcon(file.mimeType);

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className={isImage ? "sm:max-w-4xl" : "sm:max-w-md"}>
        <DialogHeader>
          <DialogTitle className="truncate pr-8">{file.name}</DialogTitle>
          <DialogDescription>{file.mimeType} &middot; {formatBytes(file.sizeInBytes)}</DialogDescription>
        </DialogHeader>

        <div className="py-2">
          {isImage ? (
            <div className="flex items-center justify-center min-h-48">
              {loading ? (
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              ) : blobUrl ? (
                <img
                  src={blobUrl}
                  alt={file.name}
                  className="max-h-[70vh] w-auto mx-auto rounded object-contain"
                />
              ) : (
                <p className="text-muted-foreground">Failed to load preview</p>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 py-8">
              <Icon className="h-16 w-16 text-muted-foreground" />
              <div className="text-center space-y-1">
                <p className="text-sm text-muted-foreground">{file.mimeType}</p>
                <p className="text-sm font-medium">{formatBytes(file.sizeInBytes)}</p>
                <p className="text-xs text-muted-foreground">
                  Uploaded {new Date(file.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          )}
        </div>

        {isImage && blobUrl && (
          <p className="text-xs text-muted-foreground text-center">
            {formatBytes(file.sizeInBytes)} &middot; {file.mimeType}
          </p>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={handleDownload} disabled={downloading}>
            {downloading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Download
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
