export interface SessionInfo {
  sessionId: string;
  userId: string;
  deviceInfo: string;
  ipAddress: string;
  createdAt: string;
  expiresAt: string;
  lastActivityAt: string | null;
  isExpired: boolean;
  isCurrentSession: boolean;
  isRememberedSession: boolean;
}
