export interface FileResponse {
  id: string;
  name: string;
  sizeInBytes: number;
  mimeType: string;
  driveId: string;
  folderId: string;
  uploaderId: string;
  uploaderName: string;
  createdAt: string;
}

export interface RenameFileRequest {
  name: string;
}

export interface MoveFileRequest {
  targetFolderId: string;
}

export interface BulkDownloadRequest {
  fileIds: string[];
}

export interface BulkSoftDeleteRequest {
  fileIds: string[];
}

export interface BulkPermanentDeleteRequest {
  fileIds: string[];
}
