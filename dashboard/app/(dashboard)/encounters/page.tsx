"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { encounters } from "@/lib/mock-data";

const statusStyles: Record<string, string> = {
  completed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  "in-progress": "border-amber-200 bg-amber-50 text-amber-700",
  scheduled: "border-cb-sky/30 bg-cb-ice text-cb-blue",
};

const filters = ["", "completed", "in-progress", "scheduled"];

export default function EncountersPage() {
  const [status, setStatus] = useState("");

  const filtered = encounters.filter((e) => !status || e.status === status);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-cb-navy">Encounters</h2>
        <p className="text-sm text-muted-foreground">
          Clinical encounters and visit notes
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
            {f ? f.charAt(0).toUpperCase() + f.slice(1).replace("-", " ") : "All"}
          </Button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((enc) => (
          <Card key={enc.id} className="card-hover border-0 shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold text-cb-navy">
                    {enc.patientName}
                    <span className="ml-2 font-normal text-muted-foreground">
                      {enc.mrn}
                    </span>
                  </CardTitle>
                  <p className="text-[13px] text-muted-foreground">
                    {new Date(enc.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })} &middot; {enc.type} &middot; {enc.department}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Provider: {enc.provider}
                  </p>
                </div>
                <Badge variant="outline" className={`text-[11px] ${statusStyles[enc.status]}`}>
                  {enc.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-[13px]">
              <div>
                <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-cb-blue">
                  Chief Complaint
                </p>
                <p className="text-muted-foreground">{enc.chiefComplaint}</p>
              </div>
              {enc.assessment && (
                <div>
                  <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-cb-blue">
                    Assessment
                  </p>
                  <p className="text-muted-foreground">{enc.assessment}</p>
                </div>
              )}
              {enc.plan && (
                <div>
                  <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-cb-blue">
                    Plan
                  </p>
                  <p className="text-muted-foreground">{enc.plan}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
