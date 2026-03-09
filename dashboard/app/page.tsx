"use client";

import { Phone, PhoneIncoming, CalendarDays, MessageSquare } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/stat-card";
import { CallCard } from "@/components/call-card";
import { usePolling } from "@/lib/use-polling";
import { fetchStats, fetchCalls } from "@/lib/api";
import type { Stats, PaginatedResponse, CallLog } from "@/lib/types";

export default function HomePage() {
  const stats = usePolling<Stats>(fetchStats);
  const recent = usePolling<PaginatedResponse<CallLog>>(
    () => fetchCalls(1, "", ""),
    10_000
  );

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold">Overview</h2>

      {/* Stats grid */}
      {stats.loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : stats.data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Calls Today" value={stats.data.calls_today} icon={Phone} />
          <StatCard title="Calls This Week" value={stats.data.calls_this_week} icon={PhoneIncoming} />
          <StatCard title="Active Appointments" value={stats.data.active_appointments} icon={CalendarDays} />
          <StatCard title="Messages" value={stats.data.total_messages} icon={MessageSquare} />
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Failed to load stats.</p>
      )}

      {/* Recent calls */}
      <div>
        <h3 className="mb-4 text-lg font-medium">Recent Calls</h3>
        {recent.loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
        ) : recent.data?.data.length ? (
          <div className="space-y-3">
            {recent.data.data.slice(0, 5).map((call) => (
              <CallCard key={call.id} call={call} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No calls recorded yet.</p>
        )}
      </div>
    </div>
  );
}
