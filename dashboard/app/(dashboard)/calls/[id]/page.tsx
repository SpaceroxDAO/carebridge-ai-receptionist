"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, Calendar, ChevronDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { OutcomeBadge } from "@/components/outcome-badge";
import { UrgencyBadge } from "@/components/urgency-badge";
import { Transcript } from "@/components/transcript";
import { fetchCall } from "@/lib/api";
import { formatDateTime, formatDuration, formatPhone } from "@/lib/formatters";
import type { CallLog } from "@/lib/types";

export default function CallDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [call, setCall] = useState<CallLog | null>(null);
  const [loading, setLoading] = useState(true);
  const [transcriptOpen, setTranscriptOpen] = useState(false);

  useEffect(() => {
    fetchCall(Number(id))
      .then(setCall)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  if (!call) {
    return <p className="text-muted-foreground">Call not found.</p>;
  }

  return (
    <div className="space-y-6">
      <Link
        href="/calls"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-cb-blue hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Call Log
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cb-ice text-cb-blue">
            <span className="text-lg font-bold">
              {(call.caller_name || "?")[0].toUpperCase()}
            </span>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-cb-navy">
              {call.caller_name || "Unknown Caller"}
            </h2>
            <p className="text-muted-foreground">
              {formatPhone(call.caller_phone)}
            </p>
          </div>
        </div>
        <OutcomeBadge outcome={call.outcome} />
      </div>

      {/* Meta row */}
      <div className="flex gap-6 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5" />
          {formatDateTime(call.started_at)}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          {formatDuration(call.duration_seconds)}
        </span>
      </div>

      {/* Summary */}
      {call.summary && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-cb-navy">
              Call Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-[13px] leading-relaxed text-muted-foreground">
              {call.summary}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Transcript (collapsed by default) */}
      <Card className="border-0 shadow-sm">
        <button
          onClick={() => setTranscriptOpen((o) => !o)}
          className="flex w-full items-center justify-between px-6 py-4"
        >
          <span className="text-sm font-semibold text-cb-navy">Transcript</span>
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform ${transcriptOpen ? "rotate-180" : ""}`}
          />
        </button>
        {transcriptOpen && (
          <CardContent className="pt-0">
            <Transcript turns={call.transcript ?? []} />
          </CardContent>
        )}
      </Card>

      {/* Structured Outputs */}
      {call.structured_outputs && (() => {
        try {
          const outputs = JSON.parse(call.structured_outputs);
          const entries = Object.entries(outputs).filter(([, v]) => v !== null && v !== "" && v !== undefined);
          if (entries.length === 0) return null;
          return (
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-cb-navy">
                  Call Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {entries.map(([key, value]) => (
                    <div
                      key={key}
                      className="rounded-lg bg-[var(--surface)] px-4 py-3"
                    >
                      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                        {key.replace(/_/g, " ")}
                      </p>
                      <p className="mt-0.5 text-[13px] font-semibold text-cb-navy">
                        {typeof value === "boolean"
                          ? value ? "Yes" : "No"
                          : String(value)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        } catch {
          return null;
        }
      })()}

      {/* Linked appointments */}
      {call.appointments && call.appointments.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-cb-navy">
              Appointments
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {call.appointments.map((apt) => (
              <div
                key={apt.id}
                className="flex items-center justify-between rounded-lg bg-[var(--surface)] px-4 py-2.5 text-sm"
              >
                <span>
                  {formatDateTime(apt.start_time)} &ndash;{" "}
                  {formatDateTime(apt.end_time)}
                </span>
                <OutcomeBadge outcome={apt.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Linked messages */}
      {call.messages && call.messages.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-cb-navy">
              Messages
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {call.messages.map((msg) => (
              <div
                key={msg.id}
                className="flex items-start justify-between rounded-lg bg-[var(--surface)] px-4 py-2.5 text-sm"
              >
                <p>{msg.message_text}</p>
                <UrgencyBadge urgency={msg.urgency} />
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
