export interface FolderResponse {
  id: string;
  name: string;
  color: string;
  isRoot: boolean;
  parentFolderId: string | null;
  driveId: string;
  createdByUserId: string;
  createdAt: string;
  itemCount: number;
}

export interface FileItemResponse {
  id: string;
  name: string;
  sizeInBytes: number;
  mimeType: string;
  storageFileId: string;
  folderId: string;
  uploaderId: string;
  uploaderName: string;
  createdAt: string;
}

export interface BreadcrumbItem {
  id: string;
  name: string;
}

export interface FolderContentsResponse {
  folders: FolderResponse[];
  files: FileItemResponse[];
  breadcrumbs: BreadcrumbItem[];
  folderName: string;
  parentFolderId: string | null;
  totalFolders: number;
  totalFiles: number;
}

export interface TrashItemResponse {
  id: string;
  name: string;
  type: "folder" | "file";
  sizeInBytes: number | null;
  mimeType: string | null;
  parentFolderId: string | null;
  deletedAt: string | null;
  createdAt: string;
  driveId: string;
  driveName: string;
  deletedByName: string;
  itemCount: number;
}

export interface GlobalTrashParams {
  page?: number;
  pageSize?: number;
  driveId?: string;
  searchTerm?: string;
}

export interface CreateFolderRequest {
  name: string;
  color?: string;
  parentFolderId?: string;
}

export interface UpdateFolderRequest {
  name?: string;
  color?: string;
}

export interface MoveFolderRequest {
  targetParentFolderId: string;
}

export interface GetFolderContentsParams {
  searchTerm?: string;
  sortBy?: string;
  ascending?: boolean;
  page?: number;
  pageSize?: number;
}
