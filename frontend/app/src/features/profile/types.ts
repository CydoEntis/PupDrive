export interface Profile {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  roles: string[];
  isEmailVerified: boolean;
  hasPassword: boolean;
  requiresEmailVerification: boolean;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
}
