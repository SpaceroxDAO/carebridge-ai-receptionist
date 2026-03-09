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
      <div>
        <h2 className="text-2xl font-bold text-cb-navy">Appointments</h2>
        <p className="text-sm text-muted-foreground">
          All scheduled, rescheduled, and cancelled appointments
        </p>
      </div>

      <div className="flex gap-1.5">
        {statuses.map((s) => (
          <Button
            key={s || "all"}
            variant={status === s ? "default" : "outline"}
            size="sm"
            className={status === s ? "" : "border-0 bg-white shadow-sm"}
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
          >
            {s ? s.charAt(0).toUpperCase() + s.slice(1) : "All"}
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
            <Card key={apt.id} className="card-hover border-0 shadow-sm">
              <CardContent className="flex items-start justify-between py-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cb-ice text-cb-blue">
                    <span className="text-sm font-semibold">
                      {(apt.caller_name || "?")[0].toUpperCase()}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-semibold text-cb-navy">
                      {apt.caller_name || "Unknown"}{" "}
                      <span className="font-normal text-muted-foreground">
                        &middot; {formatPhone(apt.caller_phone)}
                      </span>
                    </p>
                    <p className="text-[13px] text-muted-foreground">
                      {formatDateTime(apt.start_time)} &ndash;{" "}
                      {formatDateTime(apt.end_time)}
                    </p>
                    {apt.call_log_id && (
                      <Link
                        href={`/calls/${apt.call_log_id}`}
                        className="text-xs font-medium text-cb-blue hover:underline"
                      >
                        View related call
                      </Link>
                    )}
                  </div>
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
            className="border-0 bg-white shadow-sm"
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
            className="border-0 bg-white shadow-sm"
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
