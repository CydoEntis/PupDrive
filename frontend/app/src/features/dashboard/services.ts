import apiClient from "@/lib/api-client";
import type { DashboardStatsResponse } from "./types";

const prefix = "/api/dashboard";

export const dashboardService = {
  async getStats(): Promise<DashboardStatsResponse> {
    const response = await apiClient.get(`${prefix}/stats`);
    return response.data.data;
  },
};
