import { Badge } from "@/components/ui/badge";

const colors: Record<string, string> = {
  urgent: "bg-red-100 text-red-800",
  normal: "bg-blue-100 text-blue-800",
  low: "bg-gray-100 text-gray-600",
};

export function UrgencyBadge({ urgency }: { urgency: string }) {
  return (
    <Badge
      variant="secondary"
      className={colors[urgency] || "bg-gray-100 text-gray-800"}
    >
      {urgency}
    </Badge>
  );
}
