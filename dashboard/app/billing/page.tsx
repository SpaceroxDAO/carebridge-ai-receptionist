"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, TrendingUp, Clock, AlertTriangle } from "lucide-react";
import { claims } from "@/lib/mock-data";

const statusStyles: Record<string, string> = {
  paid: "border-emerald-200 bg-emerald-50 text-emerald-700",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  denied: "border-red-200 bg-red-50 text-red-700",
  appealed: "border-violet-200 bg-violet-50 text-violet-700",
};

const filters = ["", "paid", "pending", "denied", "appealed"];

function currency(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export default function BillingPage() {
  const [status, setStatus] = useState("");

  const filtered = claims.filter((c) => !status || c.status === status);

  const totalBilled = claims.reduce((s, c) => s + c.billed, 0);
  const totalPaid = claims.reduce((s, c) => s + c.paid, 0);
  const pendingCount = claims.filter((c) => c.status === "pending").length;
  const deniedCount = claims.filter((c) => c.status === "denied").length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-cb-navy">Billing & Claims</h2>
        <p className="text-sm text-muted-foreground">
          Revenue cycle management and claims tracking
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="flex items-center gap-4 py-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[13px] text-muted-foreground">Total Billed</p>
              <p className="text-xl font-bold text-cb-navy">{currency(totalBilled)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="flex items-center gap-4 py-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cb-ice text-cb-blue">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[13px] text-muted-foreground">Total Collected</p>
              <p className="text-xl font-bold text-cb-navy">{currency(totalPaid)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="flex items-center gap-4 py-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[13px] text-muted-foreground">Pending</p>
              <p className="text-xl font-bold text-cb-navy">{pendingCount} claims</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="flex items-center gap-4 py-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[13px] text-muted-foreground">Denied</p>
              <p className="text-xl font-bold text-cb-navy">{deniedCount} claims</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-1.5">
        {filters.map((f) => (
          <Button
            key={f || "all"}
            variant={status === f ? "default" : "outline"}
            size="sm"
            className={status === f ? "" : "border-0 bg-white shadow-sm"}
            onClick={() => setStatus(f)}
          >
            {f ? f.charAt(0).toUpperCase() + f.slice(1) : "All"}
          </Button>
        ))}
      </div>

      {/* Claims table */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b text-[10px] uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 text-left font-semibold">Claim ID</th>
                  <th className="px-4 py-3 text-left font-semibold">Patient</th>
                  <th className="px-4 py-3 text-left font-semibold">Service</th>
                  <th className="px-4 py-3 text-left font-semibold">Date</th>
                  <th className="px-4 py-3 text-right font-semibold">Billed</th>
                  <th className="px-4 py-3 text-right font-semibold">Paid</th>
                  <th className="px-4 py-3 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-[var(--surface)] transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{c.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-cb-navy">{c.patientName}</p>
                      <p className="text-xs text-muted-foreground">{c.insurance}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p>{c.description}</p>
                      <p className="text-xs text-muted-foreground">CPT {c.cptCode} &middot; {c.provider}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(c.serviceDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </td>
                    <td className="px-4 py-3 text-right font-medium">{currency(c.billed)}</td>
                    <td className="px-4 py-3 text-right font-medium">
                      {c.paid > 0 ? currency(c.paid) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Badge variant="outline" className={`text-[10px] ${statusStyles[c.status]}`}>
                        {c.status}
                      </Badge>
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
