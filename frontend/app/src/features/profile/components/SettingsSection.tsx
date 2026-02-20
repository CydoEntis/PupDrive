import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface SettingsSectionProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  children: ReactNode;
}

export function SettingsSection({ title, description, icon: Icon, children }: SettingsSectionProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              {Icon && <Icon className="h-5 w-5" />}
              {title}
            </h3>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <div className="lg:col-span-2">{children}</div>
        </div>
      </CardContent>
    </Card>
  );
}
