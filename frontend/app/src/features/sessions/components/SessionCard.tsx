import { format, formatDistanceToNow } from "date-fns";
import { Monitor, Smartphone, Tablet, Globe, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { SessionInfo } from "@/features/sessions/types";

function getDeviceIcon(deviceInfo: string) {
  const lower = deviceInfo.toLowerCase();
  if (lower.includes("ipad") || lower.includes("tablet")) {
    return Tablet;
  }
  if (lower.includes("mobile") || lower.includes("iphone") || lower.includes("android")) {
    return Smartphone;
  }
  return Monitor;
}

function parseDeviceInfo(deviceInfo: string) {
  const parts = deviceInfo.split(" - ");
  if (parts.length >= 2) {
    return { name: parts[0].trim(), detail: parts.slice(1).join(" · ").trim() };
  }
  return { name: deviceInfo, detail: "" };
}

interface SessionCardProps {
  session: SessionInfo;
  onRevoke: (sessionId: string) => void;
  isRevoking: boolean;
}

export function SessionCard({ session, onRevoke, isRevoking }: SessionCardProps) {
  const DeviceIcon = getDeviceIcon(session.deviceInfo);
  const { name: deviceName, detail: deviceDetail } = parseDeviceInfo(session.deviceInfo);

  return (
    <div className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
      <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
        <DeviceIcon className="h-5 w-5 text-muted-foreground" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-semibold">{deviceName}</p>
          {session.isCurrentSession && (
            <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white text-xs">
              Current
            </Badge>
          )}
          {session.isExpired && <Badge variant="destructive" className="text-xs">Expired</Badge>}
        </div>
        {deviceDetail && (
          <p className="text-sm text-muted-foreground mt-0.5">{deviceDetail}</p>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground mt-1">
          <span className="flex items-center gap-1">
            <Globe className="h-3 w-3" />
            {session.ipAddress}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {session.isCurrentSession
              ? "Now"
              : session.lastActivityAt
                ? formatDistanceToNow(new Date(session.lastActivityAt), { addSuffix: true })
                : format(new Date(session.createdAt), "PPp")}
          </span>
        </div>
      </div>

      {!session.isCurrentSession && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => onRevoke(session.sessionId)}
          disabled={isRevoking}
        >
          Revoke
        </Button>
      )}
    </div>
  );
}
