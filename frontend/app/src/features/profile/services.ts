import apiClient from "@/lib/api-client";
import type { Profile, UpdateProfileRequest } from "./types";

const prefix = "/api/account";

export const profileService = {
  async getProfile(): Promise<Profile> {
    const response = await apiClient.get(prefix);
    return response.data.data;
  },

  async updateProfile(data: UpdateProfileRequest): Promise<Profile> {
    const response = await apiClient.put(prefix, data);
    return response.data.data;
  },

  async uploadAvatar(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post(`${prefix}/avatar`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data.data;
  },

  async deleteAvatar(): Promise<void> {
    await apiClient.delete(`${prefix}/avatar`);
  },

  async resendVerificationEmail(): Promise<void> {
    await apiClient.post(`${prefix}/resend-verification`);
  },

  async deleteAccount(): Promise<void> {
    await apiClient.delete(prefix);
  },
};
