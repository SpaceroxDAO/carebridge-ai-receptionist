import { Badge } from "@/components/ui/badge";

const colors: Record<string, string> = {
  booked: "bg-green-100 text-green-800",
  rescheduled: "bg-amber-100 text-amber-800",
  cancelled: "bg-red-100 text-red-800",
  inquiry: "bg-blue-100 text-blue-800",
  message: "bg-purple-100 text-purple-800",
};

export function OutcomeBadge({ outcome }: { outcome: string }) {
  return (
    <Badge
      variant="secondary"
      className={colors[outcome] || "bg-gray-100 text-gray-800"}
    >
      {outcome}
    </Badge>
  );
}
