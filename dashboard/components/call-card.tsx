import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { OutcomeBadge } from "@/components/outcome-badge";
import { formatDateTime, formatDuration, formatPhone } from "@/lib/formatters";
import type { CallLog } from "@/lib/types";

export function CallCard({ call }: { call: CallLog }) {
  return (
    <Link href={`/calls/${call.id}`}>
      <Card className="transition-colors hover:bg-muted/50">
        <CardContent className="flex items-start justify-between py-4">
          <div className="space-y-1">
            <p className="font-medium">
              {call.caller_name || "Unknown Caller"}
            </p>
            <p className="text-sm text-muted-foreground">
              {formatPhone(call.caller_phone)}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatDateTime(call.started_at)} &middot;{" "}
              {formatDuration(call.duration_seconds)}
            </p>
          </div>
          <OutcomeBadge outcome={call.outcome} />
        </CardContent>
      </Card>
    </Link>
  );
}
