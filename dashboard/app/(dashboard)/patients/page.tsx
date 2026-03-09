"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { patients } from "@/lib/mock-data";

export default function PatientsPage() {
  const [search, setSearch] = useState("");

  const filtered = patients.filter(
    (p) =>
      !search ||
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      p.mrn.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-cb-navy">Patient Directory</h2>
        <p className="text-sm text-muted-foreground">
          {patients.length} patients &middot; {patients.filter((p) => p.status === "active").length} active
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by name or MRN..."
          className="border-0 bg-white pl-9 shadow-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        {filtered.map((p) => (
          <Link key={p.id} href={`/patients/${p.id}`}>
          <Card className="card-hover border-0 shadow-sm cursor-pointer">
            <CardContent className="flex items-center justify-between py-4">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cb-ice text-cb-blue">
                  <span className="text-sm font-semibold">
                    {p.firstName[0]}{p.lastName[0]}
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-cb-navy">
                      {p.lastName}, {p.firstName}
                    </p>
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${p.status === "active" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-gray-200 bg-gray-50 text-gray-500"}`}
                    >
                      {p.status}
                    </Badge>
                  </div>
                  <p className="text-[13px] text-muted-foreground">
                    {p.mrn} &middot; DOB: {new Date(p.dob).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} &middot; {p.gender}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {p.insurance} &middot; PCP: {p.pcp}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  {p.conditions.length > 0 && (
                    <div className="flex flex-wrap justify-end gap-1">
                      {p.conditions.slice(0, 2).map((c) => (
                        <Badge key={c} variant="outline" className="border-cb-sky/30 bg-cb-ice text-[10px] text-cb-blue">
                          {c}
                        </Badge>
                      ))}
                      {p.conditions.length > 2 && (
                        <Badge variant="outline" className="border-gray-200 bg-gray-50 text-[10px] text-gray-500">
                          +{p.conditions.length - 2}
                        </Badge>
                      )}
                    </div>
                  )}
                  {p.allergies.length > 0 && (
                    <p className="mt-1 text-[10px] text-red-500">
                      Allergies: {p.allergies.join(", ")}
                    </p>
                  )}
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
