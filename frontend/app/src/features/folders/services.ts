import apiClient from "@/lib/api-client";
import type {
  FolderResponse,
  FolderContentsResponse,
  CreateFolderRequest,
  UpdateFolderRequest,
  MoveFolderRequest,
  GetFolderContentsParams,
  TrashItemResponse,
  GlobalTrashParams,
} from "./types";
import type { PaginatedResponse } from "@/features/drives/types";

const prefix = (driveId: string) => `/api/drives/${driveId}/folders`;

export const folderService = {
  async getFolderContents(
    driveId: string,
    parentFolderId?: string,
    params: GetFolderContentsParams = {}
  ): Promise<FolderContentsResponse> {
    const searchParams = new URLSearchParams();
    if (params.searchTerm) searchParams.set("searchTerm", params.searchTerm);
    if (params.sortBy) searchParams.set("sortBy", params.sortBy);
    if (params.ascending !== undefined) searchParams.set("ascending", String(params.ascending));
    if (params.page !== undefined) searchParams.set("page", String(params.page));
    if (params.pageSize !== undefined) searchParams.set("pageSize", String(params.pageSize));

    const folderId = parentFolderId ? `/${parentFolderId}` : "";
    const qs = searchParams.toString();
    const url = `${prefix(driveId)}/contents${folderId}${qs ? `?${qs}` : ""}`;

    const response = await apiClient.get(url);
    return response.data.data;
  },

  async createFolder(driveId: string, request: CreateFolderRequest): Promise<FolderResponse> {
    const response = await apiClient.post(prefix(driveId), request);
    return response.data.data;
  },

  async updateFolder(driveId: string, folderId: string, request: UpdateFolderRequest): Promise<FolderResponse> {
    const response = await apiClient.put(`${prefix(driveId)}/${folderId}`, request);
    return response.data.data;
  },

  async moveFolder(driveId: string, folderId: string, request: MoveFolderRequest): Promise<FolderResponse> {
    const response = await apiClient.put(`${prefix(driveId)}/${folderId}/move`, request);
    return response.data.data;
  },

  async softDeleteFolder(driveId: string, folderId: string): Promise<void> {
    await apiClient.delete(`${prefix(driveId)}/${folderId}`);
  },

  async permanentDeleteFolder(driveId: string, folderId: string): Promise<void> {
    await apiClient.delete(`${prefix(driveId)}/${folderId}/permanent`);
  },

  async restoreFolder(driveId: string, folderId: string): Promise<void> {
    await apiClient.put(`${prefix(driveId)}/${folderId}/restore`);
  },

  async downloadFolderZip(driveId: string, folderId: string): Promise<Blob> {
    const response = await apiClient.get(`${prefix(driveId)}/${folderId}/download`, {
      responseType: "blob",
    });
    return response.data;
  },

  async listTrash(driveId: string, page = 1, pageSize = 50): Promise<PaginatedResponse<TrashItemResponse>> {
    const searchParams = new URLSearchParams();
    searchParams.set("page", String(page));
    searchParams.set("pageSize", String(pageSize));
    const response = await apiClient.get(`${prefix(driveId)}/trash?${searchParams.toString()}`);
    return {
      data: response.data.data,
      meta: response.data.meta,
    };
  },

  async emptyTrash(driveId: string): Promise<void> {
    await apiClient.delete(`${prefix(driveId)}/trash`);
  },

  async getAvailableMoveTargets(driveId: string, excludeFolderId?: string): Promise<FolderResponse[]> {
    const params = new URLSearchParams();
    if (excludeFolderId) params.set("excludeFolderId", excludeFolderId);
    const qs = params.toString();
    const url = `${prefix(driveId)}/available-move-targets${qs ? `?${qs}` : ""}`;
    const response = await apiClient.get(url);
    return response.data.data;
  },

  async bulkMove(
    driveId: string,
    request: { fileIds: string[]; folderIds: string[]; targetFolderId: string }
  ): Promise<void> {
    await apiClient.post(`${prefix(driveId)}/bulk-move`, request);
  },

  async bulkSoftDelete(
    driveId: string,
    request: { fileIds: string[]; folderIds: string[] }
  ): Promise<void> {
    await apiClient.post(`${prefix(driveId)}/bulk-delete`, request);
  },
};

export const trashService = {
  async listAllTrash(params: GlobalTrashParams = {}): Promise<PaginatedResponse<TrashItemResponse>> {
    const searchParams = new URLSearchParams();
    if (params.page !== undefined) searchParams.set("page", String(params.page));
    if (params.pageSize !== undefined) searchParams.set("pageSize", String(params.pageSize));
    if (params.driveId) searchParams.set("driveId", params.driveId);
    if (params.searchTerm) searchParams.set("searchTerm", params.searchTerm);

    const qs = searchParams.toString();
    const url = `/api/trash${qs ? `?${qs}` : ""}`;
    const response = await apiClient.get(url);
    return {
      data: response.data.data,
      meta: response.data.meta,
    };
  },
};
