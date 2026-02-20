import apiClient from "@/lib/api-client";
import type { InviteResponse, SendInviteRequest, DriveInviteResponse } from "./types";

const prefix = "/api/invite";

export const inviteService = {
  async listDriveInvites(driveId: string): Promise<DriveInviteResponse[]> {
    const response = await apiClient.get(`/api/drives/${driveId}/invites`);
    return response.data.data;
  },

  async cancelInvite(driveId: string, inviteId: string): Promise<void> {
    await apiClient.delete(`/api/drives/${driveId}/invites/${inviteId}`);
  },

  async resendInvite(
    driveId: string,
    inviteId: string,
  ): Promise<DriveInviteResponse> {
    const response = await apiClient.post(
      `/api/drives/${driveId}/invites/${inviteId}/resend`,
    );
    return response.data.data;
  },

  async sendInvite(request: SendInviteRequest): Promise<InviteResponse> {
    const response = await apiClient.post(prefix, request);
    return response.data.data;
  },

  async getInviteDetails(token: string): Promise<InviteResponse> {
    const response = await apiClient.get(`${prefix}/token/${token}`);
    return response.data.data;
  },

  async acceptInvite(token: string): Promise<InviteResponse> {
    const response = await apiClient.post(`${prefix}/token/${token}/accept`);
    return response.data.data;
  },

  async declineInvite(token: string): Promise<void> {
    await apiClient.post(`${prefix}/token/${token}/decline`);
  },
};
