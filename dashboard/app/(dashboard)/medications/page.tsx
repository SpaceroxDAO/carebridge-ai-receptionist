"use client";

import { useState } from "react";
import { Search, Pill } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { medications } from "@/lib/mock-data";

const statusStyles: Record<string, string> = {
  active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  discontinued: "border-red-200 bg-red-50 text-red-700",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
};

export default function MedicationsPage() {
  const [search, setSearch] = useState("");

  const filtered = medications.filter(
    (m) =>
      !search ||
      m.medication.toLowerCase().includes(search.toLowerCase()) ||
      m.patientName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-cb-navy">Medications</h2>
        <p className="text-sm text-muted-foreground">
          {medications.filter((m) => m.status === "active").length} active prescriptions across all patients
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search medication or patient..."
          className="border-0 bg-white pl-9 shadow-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        {filtered.map((rx) => (
          <Card key={rx.id} className="card-hover border-0 shadow-sm">
            <CardContent className="flex items-center justify-between py-4">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <Pill className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-cb-navy">{rx.medication}</p>
                  <p className="text-[13px] text-muted-foreground">
                    {rx.dosage} &middot; {rx.frequency}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {rx.patientName} ({rx.mrn}) &middot; Rx by {rx.prescriber}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-right">
                <div>
                  <p className="text-xs text-muted-foreground">
                    {rx.refills} refills
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Started {new Date(rx.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </p>
                </div>
                <Badge variant="outline" className={`text-[11px] ${statusStyles[rx.status]}`}>
                  {rx.status}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
