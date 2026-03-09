import { Card, CardContent } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  accent?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  accent = "bg-cb-blue/10 text-cb-blue",
}: StatCardProps) {
  return (
    <Card className="card-hover border-0 shadow-sm">
      <CardContent className="flex items-center gap-4 py-5">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[13px] font-medium text-muted-foreground">
            {title}
          </p>
          <p className="text-2xl font-bold tracking-tight text-cb-navy">
            {value}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
