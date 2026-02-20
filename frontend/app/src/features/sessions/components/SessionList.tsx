import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SessionCard } from "@/features/sessions/components/SessionCard";
import type { SessionInfo } from "@/features/sessions/types";

interface SessionListProps {
  sessions: SessionInfo[];
  onRevoke: (sessionId: string) => void;
  isRevoking: boolean;
}

export function SessionList({ sessions, onRevoke, isRevoking }: SessionListProps) {
  if (sessions.length === 0) {
    return (
      <Card>
        <CardContent className="py-8">
          <p className="text-center text-muted-foreground">No active sessions found.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Sessions</CardTitle>
        <CardDescription>Devices where you are currently signed in.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="divide-y">
          {sessions.map((session) => (
            <SessionCard
              key={session.sessionId}
              session={session}
              onRevoke={onRevoke}
              isRevoking={isRevoking}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
