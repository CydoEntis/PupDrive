export interface MemberResponse {
  id: string;
  userId: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  role: string;
  joinedAt: string;
  lastAccessedAt: string | null;
  fileCount: number;
}

export interface ChangeRoleRequest {
  role: "Owner" | "Manager" | "Member";
}

export interface PaginatedMembersResponse {
  data: MemberResponse[];
  meta: {
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}
