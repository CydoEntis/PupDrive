import apiClient from "@/lib/api-client";
import type { MemberResponse, ChangeRoleRequest, PaginatedMembersResponse } from "./types";

const prefix = (driveId: string) => `/api/drives/${driveId}/members`;

export const memberService = {
  async listMembers(
    driveId: string,
    page = 1,
    pageSize = 20,
    searchTerm?: string,
  ): Promise<PaginatedMembersResponse> {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (searchTerm) params.set("searchTerm", searchTerm);
    const response = await apiClient.get(`${prefix(driveId)}?${params}`);
    return {
      data: response.data.data,
      meta: response.data.meta,
    };
  },

  async changeRole(driveId: string, userId: string, request: ChangeRoleRequest): Promise<MemberResponse> {
    const response = await apiClient.put(`${prefix(driveId)}/${userId}/role`, request);
    return response.data.data;
  },

  async removeMember(driveId: string, userId: string): Promise<void> {
    await apiClient.delete(`${prefix(driveId)}/${userId}`);
  },

  async leaveDrive(driveId: string): Promise<void> {
    await apiClient.post(`${prefix(driveId)}/leave`);
  },
};
