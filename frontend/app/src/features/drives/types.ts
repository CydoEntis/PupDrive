export interface DriveResponse {
  id: string;
  name: string;
  color: string;
  allocatedStorageBytes: number;
  usedStorageBytes: number;
  remainingStorageBytes: number;
  ownerId: string;
  ownerName: string;
  rootFolderId: string;
  memberCount: number;
  fileCount: number;
  currentUserRole: string;
  createdAt: string;
  updatedAt: string;
}

export interface StorageBreakdown {
  images: number;
  documents: number;
  videos: number;
  audio: number;
  archives: number;
  code: number;
  other: number;
}

export interface DriveDetailResponse extends DriveResponse {
  storageBreakdown: StorageBreakdown;
}

export interface CreateDriveRequest {
  name: string;
  color: string;
  allocatedStorageBytes: number;
}

export interface UpdateDriveRequest {
  name?: string;
  color?: string;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface GetDrivesParams {
  searchTerm?: string;
  sortBy?: "name" | "createdat" | "storageused";
  ascending?: boolean;
  page?: number;
  pageSize?: number;
}
