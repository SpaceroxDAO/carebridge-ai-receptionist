"use client";

import { useState, useCallback } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CallCard } from "@/components/call-card";
import { usePolling } from "@/lib/use-polling";
import { fetchCalls } from "@/lib/api";
import type { PaginatedResponse, CallLog } from "@/lib/types";

const outcomes = ["", "booked", "rescheduled", "cancelled", "inquiry", "message"];

export default function CallsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [outcome, setOutcome] = useState("");

  const fetcher = useCallback(
    () => fetchCalls(page, search, outcome),
    [page, search, outcome]
  );
  const { data, loading } = usePolling<PaginatedResponse<CallLog>>(fetcher);
  const totalPages = data ? Math.ceil(data.total / data.per_page) : 1;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-cb-navy">Call Log</h2>
        <p className="text-sm text-muted-foreground">
          Browse and search all incoming call records
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search name or phone..."
            className="border-0 bg-white pl-9 shadow-sm"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="flex gap-1.5">
          {outcomes.map((o) => (
            <Button
              key={o || "all"}
              variant={outcome === o ? "default" : "outline"}
              size="sm"
              className={outcome === o ? "" : "border-0 bg-white shadow-sm"}
              onClick={() => {
                setOutcome(o);
                setPage(1);
              }}
            >
              {o ? o.charAt(0).toUpperCase() + o.slice(1) : "All"}
            </Button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : data?.data.length ? (
        <div className="space-y-3">
          {data.data.map((call) => (
            <CallCard key={call.id} call={call} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No calls found.</p>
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
