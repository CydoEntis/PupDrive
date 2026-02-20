export interface InviteResponse {
  id: string;
  driveId: string;
  driveName: string;
  driveColor: string;
  inviterEmail: string;
  inviterName: string | null;
  invitedUserEmail: string;
  role: string;
  status: string;
  expiresAt: string;
  createdAt: string;
}

export interface DriveInviteResponse {
  id: string;
  invitedUserEmail: string;
  inviterEmail: string;
  inviterName: string | null;
  role: string;
  status: string;
  expiresAt: string;
  createdAt: string;
}

export interface SendInviteRequest {
  driveId: string;
  invitedUserEmail: string;
  role: "Manager" | "Member";
}
