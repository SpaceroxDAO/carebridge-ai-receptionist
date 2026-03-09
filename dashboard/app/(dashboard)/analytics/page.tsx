"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  Stethoscope,
  FlaskConical,
  CreditCard,
  Clock,
  Building2,
  UserCheck,
  ArrowUpRight,
} from "lucide-react";
import { ehrStats } from "@/lib/mock-data";

const metrics = [
  { label: "Total Patients", value: ehrStats.totalPatients.toLocaleString(), icon: Users, accent: "bg-cb-ice text-cb-blue", change: "+124 this month" },
  { label: "Encounters Today", value: ehrStats.encountersToday.toString(), icon: Stethoscope, accent: "bg-emerald-50 text-emerald-600", change: "+8% vs last week" },
  { label: "Pending Labs", value: ehrStats.pendingLabs.toString(), icon: FlaskConical, accent: "bg-amber-50 text-amber-600", change: "14 critical" },
  { label: "Pending Claims", value: `$${(ehrStats.pendingClaims * 185).toLocaleString()}`, icon: CreditCard, accent: "bg-violet-50 text-violet-600", change: `${ehrStats.pendingClaims} claims` },
  { label: "Avg Wait Time", value: ehrStats.avgWaitTime, icon: Clock, accent: "bg-rose-50 text-rose-600", change: "-3 min vs avg" },
  { label: "Bed Occupancy", value: ehrStats.bedOccupancy, icon: Building2, accent: "bg-sky-50 text-sky-600", change: "Across 150+ facilities" },
  { label: "Staff On Duty", value: ehrStats.staffOnDuty.toLocaleString(), icon: UserCheck, accent: "bg-teal-50 text-teal-600", change: "All shifts combined" },
  { label: "Open Referrals", value: ehrStats.openReferrals.toString(), icon: ArrowUpRight, accent: "bg-orange-50 text-orange-600", change: "62 urgent" },
];

const departmentData = [
  { dept: "Primary Care", encounters: 89, revenue: 142500, satisfaction: 94 },
  { dept: "Cardiology", encounters: 47, revenue: 198400, satisfaction: 96 },
  { dept: "Orthopedics", encounters: 38, revenue: 175200, satisfaction: 91 },
  { dept: "Psychiatry", encounters: 52, revenue: 88400, satisfaction: 93 },
  { dept: "Gastroenterology", encounters: 31, revenue: 124800, satisfaction: 95 },
  { dept: "Pediatrics", encounters: 64, revenue: 96200, satisfaction: 97 },
  { dept: "Emergency", encounters: 21, revenue: 267100, satisfaction: 88 },
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-8">
      {/* Header banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--cb-navy)] via-[var(--cb-navy)] to-[var(--cb-blue)] px-8 py-7 text-white">
        <div className="relative z-10">
          <h2 className="text-2xl font-bold tracking-tight">
            System Analytics
          </h2>
          <p className="mt-1 text-sm text-white/60">
            Real-time metrics across Carebridge Health Systems &middot; 150+
            Hospitals &middot; 1,800 Clinics
          </p>
        </div>
        <svg
          className="absolute -right-4 -bottom-2 h-32 w-64 text-white/[0.04]"
          viewBox="0 0 200 80"
          fill="none"
        >
          <path d="M10 70 Q100 -10 190 70" stroke="currentColor" strokeWidth="3" fill="none" />
          <line x1="40" y1="70" x2="50" y2="28" stroke="currentColor" strokeWidth="2" />
          <line x1="70" y1="70" x2="73" y2="12" stroke="currentColor" strokeWidth="2" />
          <line x1="100" y1="70" x2="100" y2="5" stroke="currentColor" strokeWidth="2" />
          <line x1="130" y1="70" x2="127" y2="12" stroke="currentColor" strokeWidth="2" />
          <line x1="160" y1="70" x2="150" y2="28" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>

      {/* KPI grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <Card key={m.label} className="card-hover border-0 shadow-sm">
            <CardContent className="py-5">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${m.accent}`}>
                  <m.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[12px] text-muted-foreground">{m.label}</p>
                  <p className="text-xl font-bold tracking-tight text-cb-navy">{m.value}</p>
                </div>
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">{m.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Department breakdown */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-cb-navy">
            Department Performance — Today
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b text-[10px] uppercase tracking-wide text-muted-foreground">
                  <th className="px-6 py-3 text-left font-semibold">Department</th>
                  <th className="px-6 py-3 text-right font-semibold">Encounters</th>
                  <th className="px-6 py-3 text-right font-semibold">Revenue</th>
                  <th className="px-6 py-3 text-right font-semibold">Satisfaction</th>
                  <th className="px-6 py-3 text-left font-semibold">Performance</th>
                </tr>
              </thead>
              <tbody>
                {departmentData.map((d) => (
                  <tr
                    key={d.dept}
                    className="border-b last:border-0 transition-colors hover:bg-[var(--surface)]"
                  >
                    <td className="px-6 py-3 font-medium text-cb-navy">{d.dept}</td>
                    <td className="px-6 py-3 text-right">{d.encounters}</td>
                    <td className="px-6 py-3 text-right font-medium">
                      ${d.revenue.toLocaleString()}
                    </td>
                    <td className="px-6 py-3 text-right">{d.satisfaction}%</td>
                    <td className="px-6 py-3">
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[var(--cb-blue)] to-[var(--cb-sky)]"
                          style={{ width: `${d.satisfaction}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
