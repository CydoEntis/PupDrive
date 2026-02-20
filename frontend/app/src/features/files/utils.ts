import {
  File as FileIcon,
  Image,
  FileText,
  Film,
  Music,
  Archive,
  Code,
  type LucideIcon,
} from "lucide-react";

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function formatFileType(mimeType: string): string {
  if (mimeType.startsWith("image/")) return mimeType.replace("image/", "").toUpperCase();
  if (mimeType.startsWith("video/")) return mimeType.replace("video/", "").toUpperCase();
  if (mimeType.startsWith("audio/")) return mimeType.replace("audio/", "").toUpperCase();
  if (mimeType.includes("pdf")) return "PDF";
  if (mimeType.includes("spreadsheet") || mimeType.includes("excel")) return "Spreadsheet";
  if (mimeType.includes("presentation") || mimeType.includes("powerpoint")) return "Presentation";
  if (mimeType.includes("document") || mimeType.includes("word")) return "Document";
  if (mimeType.includes("zip")) return "ZIP";
  if (mimeType.includes("gzip")) return "GZIP";
  if (mimeType.includes("tar")) return "TAR";
  if (mimeType.includes("archive")) return "Archive";
  if (mimeType.includes("json")) return "JSON";
  if (mimeType.includes("xml")) return "XML";
  if (mimeType.includes("html")) return "HTML";
  if (mimeType.includes("javascript")) return "JavaScript";
  if (mimeType.includes("text/plain")) return "Text";
  if (mimeType.includes("text/csv")) return "CSV";
  const sub = mimeType.split("/")[1];
  if (sub) return sub.toUpperCase();
  return mimeType;
}

export function getFileIcon(mimeType: string): LucideIcon {
  if (mimeType.startsWith("image/")) return Image;
  if (mimeType.startsWith("video/")) return Film;
  if (mimeType.startsWith("audio/")) return Music;
  if (mimeType.includes("pdf") || mimeType.includes("document") || mimeType.includes("text"))
    return FileText;
  if (mimeType.includes("zip") || mimeType.includes("archive") || mimeType.includes("tar") || mimeType.includes("gzip"))
    return Archive;
  if (mimeType.includes("javascript") || mimeType.includes("json") || mimeType.includes("xml") || mimeType.includes("html"))
    return Code;
  return FileIcon;
}
