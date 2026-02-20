import { Users, Crown, Shield, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface MemberStatsCardsProps {
  stats: {
    total: number;
    owners: number;
    managers: number;
    members: number;
  };
}

export function MemberStatsCards({ stats }: MemberStatsCardsProps) {
  const cards = [
    { label: "Total Members", value: stats.total, icon: Users },
    { label: "Owners", value: stats.owners, icon: Crown },
    { label: "Managers", value: stats.managers, icon: Shield },
    { label: "Members", value: stats.members, icon: User },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{card.label}</p>
                <p className="text-2xl font-bold">{card.value}</p>
              </div>
              <card.icon className="h-5 w-5 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
