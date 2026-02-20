import apiClient from "@/lib/api-client";
import type { FileResponse, RenameFileRequest, MoveFileRequest } from "./types";

const prefix = (driveId: string) => `/api/drives/${driveId}/files`;

export const fileService = {
  async uploadFile(driveId: string, file: File, folderId?: string): Promise<FileResponse> {
    const formData = new FormData();
    formData.append("file", file);
    if (folderId) formData.append("folderId", folderId);

    const response = await apiClient.post(prefix(driveId), formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data.data;
  },

  async bulkUpload(driveId: string, files: File[], folderId?: string): Promise<FileResponse[]> {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    if (folderId) formData.append("folderId", folderId);

    const response = await apiClient.post(`${prefix(driveId)}/upload-multiple`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data.data;
  },

  async getFileMetadata(driveId: string, fileId: string): Promise<FileResponse> {
    const response = await apiClient.get(`${prefix(driveId)}/${fileId}`);
    return response.data.data;
  },

  async downloadFile(driveId: string, fileId: string): Promise<Blob> {
    const response = await apiClient.get(`${prefix(driveId)}/${fileId}/download`, {
      responseType: "blob",
    });
    return response.data;
  },

  async bulkDownload(driveId: string, fileIds: string[]): Promise<Blob> {
    const response = await apiClient.post(
      `${prefix(driveId)}/bulk-download`,
      { fileIds },
      { responseType: "blob" }
    );
    return response.data;
  },

  async renameFile(driveId: string, fileId: string, request: RenameFileRequest): Promise<FileResponse> {
    const response = await apiClient.put(`${prefix(driveId)}/${fileId}`, request);
    return response.data.data;
  },

  async moveFile(driveId: string, fileId: string, request: MoveFileRequest): Promise<FileResponse> {
    const response = await apiClient.put(`${prefix(driveId)}/${fileId}/move`, request);
    return response.data.data;
  },

  async softDeleteFile(driveId: string, fileId: string): Promise<void> {
    await apiClient.put(`${prefix(driveId)}/${fileId}/trash`);
  },

  async restoreFile(driveId: string, fileId: string): Promise<void> {
    await apiClient.put(`${prefix(driveId)}/${fileId}/restore`);
  },

  async permanentDeleteFile(driveId: string, fileId: string): Promise<void> {
    await apiClient.delete(`${prefix(driveId)}/${fileId}/permanent`);
  },

  async bulkSoftDelete(driveId: string, fileIds: string[]): Promise<void> {
    await apiClient.post(`${prefix(driveId)}/bulk-trash`, { fileIds });
  },

  async bulkPermanentDelete(driveId: string, fileIds: string[]): Promise<void> {
    await apiClient.post(`${prefix(driveId)}/bulk-delete`, { fileIds });
  },
};
