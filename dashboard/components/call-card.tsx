import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight } from "lucide-react";
import { OutcomeBadge } from "@/components/outcome-badge";
import { formatDateTime, formatDuration, formatPhone } from "@/lib/formatters";
import type { CallLog } from "@/lib/types";

export function CallCard({ call }: { call: CallLog }) {
  return (
    <Link href={`/calls/${call.id}`}>
      <Card className="card-hover border-0 shadow-sm">
        <CardContent className="flex items-center justify-between py-4">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cb-ice text-cb-blue">
              <span className="text-sm font-semibold">
                {(call.caller_name || "?")[0].toUpperCase()}
              </span>
            </div>
            <div className="space-y-0.5">
              <p className="font-semibold text-cb-navy">
                {call.caller_name || "Unknown Caller"}
              </p>
              <p className="text-[13px] text-muted-foreground">
                {formatPhone(call.caller_phone)} &middot;{" "}
                {formatDateTime(call.started_at)} &middot;{" "}
                {formatDuration(call.duration_seconds)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <OutcomeBadge outcome={call.outcome} />
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
