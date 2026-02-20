import type { MemberResponse } from "./types";

export function formatRelativeTime(dateString: string | null): string {
  if (!dateString) return "Never";
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  const diffWeeks = Math.floor(diffDays / 7);

  if (diffMinutes < 1) return "Active now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffWeeks < 4) return `${diffWeeks} week${diffWeeks !== 1 ? "s" : ""} ago`;
  return date.toLocaleDateString();
}

export function formatJoinedDate(dateString: string): string {
  return `Joined ${new Date(dateString).toLocaleDateString("en-US", { month: "short", year: "numeric" })}`;
}

export function getInitials(member: MemberResponse): string {
  if (member.firstName || member.lastName) {
    return `${member.firstName?.[0] ?? ""}${member.lastName?.[0] ?? ""}`.toUpperCase();
  }
  return member.email[0].toUpperCase();
}

export function getDisplayName(member: MemberResponse): string {
  if (member.firstName || member.lastName) {
    return `${member.firstName ?? ""} ${member.lastName ?? ""}`.trim();
  }
  return member.email;
}
