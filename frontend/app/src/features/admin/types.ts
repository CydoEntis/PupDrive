export interface AdminUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  roles: string[];
  isEmailVerified: boolean;
  isLocked: boolean;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  lockedUsers: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    pagination: PaginationMeta;
    stats: UserStats;
  };
}

export interface GetUsersParams {
  search?: string;
  role?: string;
  isLocked?: boolean;
  isVerified?: boolean;
  sortBy?: "email" | "firstName" | "lastName" | "isLocked" | "isEmailVerified";
  sortOrder?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}
