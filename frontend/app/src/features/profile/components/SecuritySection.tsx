import { Link } from "@tanstack/react-router";
import { Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function SecuritySection() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Security & Sessions
        </CardTitle>
        <CardDescription>Manage your active sessions and security settings.</CardDescription>
      </CardHeader>
      <CardContent>
        <Link to="/settings/sessions">
          <Button variant="outline">Manage Active Sessions</Button>
        </Link>
      </CardContent>
    </Card>
  );
}
