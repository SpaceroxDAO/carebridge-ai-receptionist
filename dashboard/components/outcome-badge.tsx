import { Badge } from "@/components/ui/badge";

const styles: Record<string, string> = {
  booked: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rescheduled: "bg-amber-50 text-amber-700 border-amber-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
  inquiry: "bg-cb-ice text-cb-blue border-[var(--cb-sky)]/30",
  message: "bg-violet-50 text-violet-700 border-violet-200",
};

export function OutcomeBadge({ outcome }: { outcome: string }) {
  return (
    <Badge
      variant="outline"
      className={`text-[11px] font-medium capitalize ${styles[outcome] || "bg-gray-50 text-gray-600 border-gray-200"}`}
    >
      {outcome}
    </Badge>
  );
}
