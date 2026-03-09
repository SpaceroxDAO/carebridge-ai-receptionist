"use client";

import {
  Phone,
  PhoneIncoming,
  CalendarDays,
  MessageSquare,
  Activity,
} from "lucide-react";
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
      {/* Header banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--cb-navy)] via-[var(--cb-navy)] to-[var(--cb-blue)] px-8 py-7 text-white">
        <div className="relative z-10">
          <div className="mb-1 flex items-center gap-2">
            <Activity className="h-4 w-4 text-[var(--cb-sky)]" />
            <span className="text-xs font-medium uppercase tracking-widest text-[var(--cb-sky)]">
              Live Dashboard
            </span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            AI Receptionist Overview
          </h2>
          <p className="mt-1 text-sm text-white/60">
            Real-time call analytics and appointment management
          </p>
        </div>
        {/* Decorative bridge arc */}
        <svg
          className="absolute -right-4 -bottom-2 h-32 w-64 text-white/[0.04]"
          viewBox="0 0 200 80"
          fill="none"
        >
          <path
            d="M10 70 Q100 -10 190 70"
            stroke="currentColor"
            strokeWidth="3"
            fill="none"
          />
          <line x1="40" y1="70" x2="50" y2="28" stroke="currentColor" strokeWidth="2" />
          <line x1="70" y1="70" x2="73" y2="12" stroke="currentColor" strokeWidth="2" />
          <line x1="100" y1="70" x2="100" y2="5" stroke="currentColor" strokeWidth="2" />
          <line x1="130" y1="70" x2="127" y2="12" stroke="currentColor" strokeWidth="2" />
          <line x1="160" y1="70" x2="150" y2="28" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>

      {/* Stats grid */}
      {stats.loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : stats.data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Calls Today"
            value={stats.data.calls_today}
            icon={Phone}
            accent="bg-cb-ice text-cb-blue"
          />
          <StatCard
            title="This Week"
            value={stats.data.calls_this_week}
            icon={PhoneIncoming}
            accent="bg-violet-50 text-violet-600"
          />
          <StatCard
            title="Active Appointments"
            value={stats.data.active_appointments}
            icon={CalendarDays}
            accent="bg-emerald-50 text-emerald-600"
          />
          <StatCard
            title="Messages"
            value={stats.data.total_messages}
            icon={MessageSquare}
            accent="bg-amber-50 text-amber-600"
          />
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Failed to load stats.</p>
      )}

      {/* Recent calls */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-cb-navy">Recent Calls</h3>
          <a
            href="/calls"
            className="text-[13px] font-medium text-cb-blue hover:underline"
          >
            View all
          </a>
        </div>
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
