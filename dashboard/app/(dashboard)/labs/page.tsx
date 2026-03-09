"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { labResults } from "@/lib/mock-data";

const statusStyles: Record<string, string> = {
  completed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  "in-progress": "border-cb-sky/30 bg-cb-ice text-cb-blue",
};

const flagStyles: Record<string, string> = {
  normal: "text-foreground",
  high: "text-red-600 font-semibold",
  low: "text-amber-600 font-semibold",
  critical: "text-red-700 font-bold bg-red-50",
};

const filters = ["", "completed", "pending"];

export default function LabsPage() {
  const [status, setStatus] = useState("");

  const filtered = labResults.filter((l) => !status || l.status === status);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-cb-navy">Lab Results</h2>
        <p className="text-sm text-muted-foreground">
          {labResults.filter((l) => l.status === "pending").length} pending &middot;{" "}
          {labResults.filter((l) => l.status === "completed").length} completed
        </p>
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

      <div className="space-y-4">
        {filtered.map((lab) => (
          <Card key={lab.id} className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold text-cb-navy">
                    {lab.testName}
                  </CardTitle>
                  <p className="text-[13px] text-muted-foreground">
                    {lab.patientName} ({lab.mrn}) &middot; Ordered by {lab.orderedBy}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Ordered: {new Date(lab.orderDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    {lab.resultDate && ` · Resulted: ${new Date(lab.resultDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`}
                  </p>
                </div>
                <Badge variant="outline" className={`text-[11px] ${statusStyles[lab.status]}`}>
                  {lab.status}
                </Badge>
              </div>
            </CardHeader>
            {lab.results.length > 0 && (
              <CardContent>
                <div className="rounded-lg bg-[var(--surface)] p-3">
                  <table className="w-full text-[13px]">
                    <thead>
                      <tr className="text-[10px] uppercase tracking-wide text-muted-foreground">
                        <th className="pb-2 text-left font-semibold">Test</th>
                        <th className="pb-2 text-right font-semibold">Result</th>
                        <th className="pb-2 text-right font-semibold">Unit</th>
                        <th className="pb-2 text-right font-semibold">Ref Range</th>
                        <th className="pb-2 text-right font-semibold">Flag</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lab.results.map((r) => (
                        <tr key={r.name} className="border-t border-white/60">
                          <td className="py-1.5 text-foreground">{r.name}</td>
                          <td className={`py-1.5 text-right ${flagStyles[r.flag]}`}>{r.value}</td>
                          <td className="py-1.5 text-right text-muted-foreground">{r.unit}</td>
                          <td className="py-1.5 text-right text-muted-foreground">{r.range}</td>
                          <td className="py-1.5 text-right">
                            {r.flag !== "normal" && (
                              <Badge
                                variant="outline"
                                className={`text-[10px] ${r.flag === "high" ? "border-red-200 bg-red-50 text-red-600" : r.flag === "low" ? "border-amber-200 bg-amber-50 text-amber-600" : "border-red-300 bg-red-100 text-red-700"}`}
                              >
                                {r.flag.toUpperCase()}
                              </Badge>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
