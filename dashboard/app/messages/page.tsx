"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { UrgencyBadge } from "@/components/urgency-badge";
import { usePolling } from "@/lib/use-polling";
import { fetchMessages } from "@/lib/api";
import { formatDateTime, formatPhone } from "@/lib/formatters";
import type { PaginatedResponse, Message } from "@/lib/types";

const urgencies = ["", "urgent", "normal", "low"];

export default function MessagesPage() {
  const [page, setPage] = useState(1);
  const [urgency, setUrgency] = useState("");

  const fetcher = useCallback(
    () => fetchMessages(page, urgency),
    [page, urgency]
  );
  const { data, loading } = usePolling<PaginatedResponse<Message>>(fetcher);
  const totalPages = data ? Math.ceil(data.total / data.per_page) : 1;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-cb-navy">Messages</h2>
        <p className="text-sm text-muted-foreground">
          Messages left by callers for the care team
        </p>
      </div>

      <div className="flex gap-1.5">
        {urgencies.map((u) => (
          <Button
            key={u || "all"}
            variant={urgency === u ? "default" : "outline"}
            size="sm"
            className={urgency === u ? "" : "border-0 bg-white shadow-sm"}
            onClick={() => {
              setUrgency(u);
              setPage(1);
            }}
          >
            {u ? u.charAt(0).toUpperCase() + u.slice(1) : "All"}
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
          {data.data.map((msg) => (
            <Card key={msg.id} className="card-hover border-0 shadow-sm">
              <CardContent className="flex items-start justify-between py-4">
                <div className="space-y-1">
                  <p className="font-semibold text-cb-navy">
                    {msg.caller_name || "Unknown"}{" "}
                    <span className="font-normal text-muted-foreground">
                      &middot; {formatPhone(msg.caller_phone)}
                    </span>
                  </p>
                  <p className="text-[13px] leading-relaxed">
                    {msg.message_text}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(msg.created_at)}
                  </p>
                </div>
                <UrgencyBadge urgency={msg.urgency} />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No messages yet.</p>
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
