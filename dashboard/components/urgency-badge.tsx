import { Badge } from "@/components/ui/badge";

const styles: Record<string, string> = {
  urgent: "bg-red-50 text-red-700 border-red-200",
  normal: "bg-cb-ice text-cb-blue border-[var(--cb-sky)]/30",
  low: "bg-gray-50 text-gray-500 border-gray-200",
};

export function UrgencyBadge({ urgency }: { urgency: string }) {
  return (
    <Badge
      variant="outline"
      className={`text-[11px] font-medium capitalize ${styles[urgency] || "bg-gray-50 text-gray-600 border-gray-200"}`}
    >
      {urgency}
    </Badge>
  );
}
