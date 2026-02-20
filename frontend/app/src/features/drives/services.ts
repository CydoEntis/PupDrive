import apiClient from "@/lib/api-client";
import type {
  DriveResponse,
  DriveDetailResponse,
  CreateDriveRequest,
  UpdateDriveRequest,
  GetDrivesParams,
  PaginatedResponse,
} from "./types";

const prefix = "/api/drives";

export const driveService = {
  async listDrives(params: GetDrivesParams = {}): Promise<PaginatedResponse<DriveResponse>> {
    const searchParams = new URLSearchParams();

    if (params.searchTerm) searchParams.set("searchTerm", params.searchTerm);
    if (params.sortBy) searchParams.set("sortBy", params.sortBy);
    if (params.ascending !== undefined) searchParams.set("ascending", String(params.ascending));
    if (params.page !== undefined) searchParams.set("page", String(params.page));
    if (params.pageSize !== undefined) searchParams.set("pageSize", String(params.pageSize));

    const queryString = searchParams.toString();
    const url = queryString ? `${prefix}?${queryString}` : prefix;

    const response = await apiClient.get(url);
    return {
      data: response.data.data,
      meta: response.data.meta,
    };
  },

  async getDriveDetails(driveId: string): Promise<DriveDetailResponse> {
    const response = await apiClient.get(`${prefix}/${driveId}`);
    return response.data.data;
  },

  async createDrive(request: CreateDriveRequest): Promise<DriveResponse> {
    const response = await apiClient.post(prefix, request);
    return response.data.data;
  },

  async updateDrive(driveId: string, request: UpdateDriveRequest): Promise<DriveResponse> {
    const response = await apiClient.put(`${prefix}/${driveId}`, request);
    return response.data.data;
  },

  async deleteDrive(driveId: string): Promise<void> {
    await apiClient.delete(`${prefix}/${driveId}`);
  },

  async getRecentDrives(): Promise<DriveResponse[]> {
    const response = await apiClient.get(`${prefix}/recent`);
    return response.data.data;
  },
};
