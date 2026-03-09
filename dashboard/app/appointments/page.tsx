"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { OutcomeBadge } from "@/components/outcome-badge";
import { usePolling } from "@/lib/use-polling";
import { fetchAppointments } from "@/lib/api";
import { formatDateTime, formatPhone } from "@/lib/formatters";
import type { PaginatedResponse, Appointment } from "@/lib/types";

const statuses = ["", "booked", "rescheduled", "cancelled"];

export default function AppointmentsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");

  const fetcher = useCallback(
    () => fetchAppointments(page, status),
    [page, status]
  );
  const { data, loading } = usePolling<PaginatedResponse<Appointment>>(fetcher);
  const totalPages = data ? Math.ceil(data.total / data.per_page) : 1;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Appointments</h2>

      <div className="flex gap-1">
        {statuses.map((s) => (
          <Button
            key={s || "all"}
            variant={status === s ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
          >
            {s || "All"}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : data?.data.length ? (
        <div className="space-y-3">
          {data.data.map((apt) => (
            <Card key={apt.id}>
              <CardContent className="flex items-start justify-between py-4">
                <div className="space-y-1">
                  <p className="font-medium">
                    {apt.caller_name || "Unknown"} &middot;{" "}
                    {formatPhone(apt.caller_phone)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatDateTime(apt.start_time)} &ndash;{" "}
                    {formatDateTime(apt.end_time)}
                  </p>
                  {apt.call_log_id && (
                    <Link
                      href={`/calls/${apt.call_log_id}`}
                      className="text-xs text-primary hover:underline"
                    >
                      View related call
                    </Link>
                  )}
                </div>
                <OutcomeBadge outcome={apt.status} />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No appointments found.</p>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
