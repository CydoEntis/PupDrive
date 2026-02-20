import apiClient from "@/lib/api-client";
import type { GetUsersParams, PaginatedResponse, AdminUser } from "./types";

const prefix = "/api/admin";

export const adminService = {
  async getUsers(params: GetUsersParams = {}): Promise<PaginatedResponse<AdminUser>> {
    const searchParams = new URLSearchParams();

    if (params.search) searchParams.set("search", params.search);
    if (params.role) searchParams.set("role", params.role);
    if (params.isLocked !== undefined) searchParams.set("isLocked", String(params.isLocked));
    if (params.isVerified !== undefined) searchParams.set("isVerified", String(params.isVerified));
    if (params.sortBy) searchParams.set("sortBy", params.sortBy);
    if (params.sortOrder) searchParams.set("sortOrder", params.sortOrder);
    if (params.page !== undefined) searchParams.set("page", String(params.page));
    if (params.pageSize !== undefined) searchParams.set("pageSize", String(params.pageSize));

    const queryString = searchParams.toString();
    const url = queryString ? `${prefix}/users?${queryString}` : `${prefix}/users`;

    const response = await apiClient.get(url);
    return {
      data: response.data.data,
      meta: response.data.meta,
    };
  },

  async updateUserRoles(userId: string, roles: string[]): Promise<void> {
    await apiClient.post(`${prefix}/users/${userId}/roles`, { roles });
  },

  async lockUser(userId: string): Promise<void> {
    await apiClient.post(`${prefix}/users/${userId}/lock`);
  },

  async unlockUser(userId: string): Promise<void> {
    await apiClient.post(`${prefix}/users/${userId}/unlock`);
  },

  async deleteUser(userId: string): Promise<void> {
    await apiClient.delete(`${prefix}/users/${userId}`);
  },
};
