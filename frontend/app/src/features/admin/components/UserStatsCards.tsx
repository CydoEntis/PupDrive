import { Lock, Users, UserCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCountUp } from "@/features/landing/useCountUp";
import type { UserStats } from "../types";

function AnimatedValue({ value }: { value: number }) {
  const counter = useCountUp(value, 1000);
  return (
    <div ref={counter.ref} className="text-2xl font-bold">
      {counter.value}
    </div>
  );
}

interface UserStatsCardsProps {
  stats: UserStats | undefined;
  isLoading: boolean;
}

export function UserStatsCards({ stats, isLoading }: UserStatsCardsProps) {
  const cards = [
    {
      title: "Total Users",
      value: stats?.totalUsers ?? 0,
      icon: Users,
      color: "text-muted-foreground",
    },
    {
      title: "Active Users",
      value: stats?.activeUsers ?? 0,
      icon: UserCheck,
      color: "text-green-600 dark:text-green-400",
    },
    {
      title: "Locked Users",
      value: stats?.lockedUsers ?? 0,
      icon: Lock,
      color: "text-destructive",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className={`h-4 w-4 ${card.color}`} />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <AnimatedValue value={card.value} />
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
