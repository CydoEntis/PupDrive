import { useNavigate } from "@tanstack/react-router";
import { Plus, UserPlus, Upload } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface QuickActionsProps {
  onCreateDrive: () => void;
}

export function QuickActions({ onCreateDrive }: QuickActionsProps) {
  const navigate = useNavigate();

  const actions = [
    {
      label: "Create New Drive",
      description: "Organize your files with a new drive",
      icon: Plus,
      onClick: onCreateDrive,
    },
    {
      label: "Invite Team Members",
      description: "Collaborate with your team",
      icon: UserPlus,
      onClick: () => navigate({ to: "/drives" }),
    },
    {
      label: "Upload Files",
      description: "Add files to your drives",
      icon: Upload,
      onClick: () => navigate({ to: "/drives" }),
    },
  ];

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Common tasks to get you started</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            className="flex items-center gap-3 rounded-lg border p-4 text-left transition-colors hover:bg-muted/50"
            onClick={action.onClick}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
              <action.icon className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <div className="text-sm font-medium">{action.label}</div>
              <div className="text-xs text-muted-foreground">
                {action.description}
              </div>
            </div>
          </button>
        ))}
      </CardContent>
    </Card>
  );
}
