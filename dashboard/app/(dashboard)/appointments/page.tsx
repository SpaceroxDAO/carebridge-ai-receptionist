"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { usePolling } from "@/lib/use-polling";
import {
  fetchAppointments,
  updateAppointment,
  cancelAppointment,
} from "@/lib/api";
import { formatDate, formatDateTime, formatPhone } from "@/lib/formatters";
import type { PaginatedResponse, Appointment } from "@/lib/types";
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Pencil,
  Trash2,
  X,
  Check,
  Phone,
  MapPinned,
  Stethoscope,
  Heart,
  FileText,
  RotateCcw,
} from "lucide-react";

// Matches services from business_config.json used by Vapi assistant
const SERVICE_TYPES = [
  "Primary Care Consultation",
  "Specialist Referral Consultation",
  "Annual Wellness Exam",
  "Urgent Care Visit",
  "Telehealth Consultation",
  "Lab Work & Diagnostics",
  "Physical Therapy Session",
  "Mental Health Consultation",
];

const statuses = ["", "booked", "rescheduled", "cancelled"];

const statusStyles: Record<string, string> = {
  booked: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rescheduled: "border-amber-200 bg-amber-50 text-amber-700",
  cancelled: "border-red-200 bg-red-50 text-red-700",
};

export default function AppointmentsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [expandedAppt, setExpandedAppt] = useState<number | null>(null);
  const [editingAppt, setEditingAppt] = useState<number | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editServiceType, setEditServiceType] = useState("");
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetcher = useCallback(
    () => fetchAppointments(page, status),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [page, status, refreshKey]
  );
  const { data, loading } = usePolling<PaginatedResponse<Appointment>>(
    fetcher
  );
  const totalPages = data ? Math.ceil(data.total / data.per_page) : 1;

  const refresh = () => setRefreshKey((k) => k + 1);

  // Derive a service type from the appointment ID for demo consistency
  const getServiceType = (apt: Appointment) =>
    SERVICE_TYPES[apt.id % SERVICE_TYPES.length];

  const handleCancelAppt = async (id: number) => {
    setCancellingId(id);
    try {
      await cancelAppointment(id);
      refresh();
      setExpandedAppt(null);
    } catch {
      /* noop */
    }
    setCancellingId(null);
  };

  const handleRebook = async (apt: Appointment) => {
    setSavingId(apt.id);
    try {
      await updateAppointment(apt.id, { status: "booked" });
      refresh();
    } catch {
      /* noop */
    }
    setSavingId(null);
  };

  const handleStartEdit = (a: Appointment) => {
    setEditingAppt(a.id);
    setEditServiceType(getServiceType(a));
    if (a.start_time) {
      const dt = new Date(a.start_time);
      setEditDate(dt.toISOString().slice(0, 10));
      setEditTime(dt.toTimeString().slice(0, 5));
    }
  };

  const handleSaveEdit = async (a: Appointment) => {
    if (!editDate || !editTime) return;
    setSavingId(a.id);
    try {
      const start = new Date(`${editDate}T${editTime}:00`);
      const end = new Date(start.getTime() + 30 * 60 * 1000);
      await updateAppointment(a.id, {
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        status: "rescheduled",
      });
      setEditingAppt(null);
      refresh();
    } catch {
      /* noop */
    }
    setSavingId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-cb-navy">Appointments</h2>
        <p className="text-sm text-muted-foreground">
          All scheduled, rescheduled, and cancelled appointments
        </p>
      </div>

      <div className="flex gap-1.5">
        {statuses.map((s) => (
          <Button
            key={s || "all"}
            variant={status === s ? "default" : "outline"}
            size="sm"
            className={status === s ? "" : "border-0 bg-white shadow-sm"}
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
          >
            {s ? s.charAt(0).toUpperCase() + s.slice(1) : "All"}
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
          {data.data.map((apt) => {
            const isExpanded = expandedAppt === apt.id;
            const isEditing = editingAppt === apt.id;
            const isActive =
              apt.status === "booked" || apt.status === "rescheduled";
            const serviceType = getServiceType(apt);

            return (
              <Card
                key={apt.id}
                className={`border-0 shadow-sm transition-all ${
                  isExpanded ? "ring-1 ring-[var(--cb-sky)]/40" : ""
                }`}
              >
                <CardContent className="p-0">
                  {/* Header row */}
                  <div className="flex items-center gap-2 px-5 py-4">
                    {/* Clickable main area */}
                    <button
                      type="button"
                      className="flex flex-1 items-start gap-4 text-left"
                      onClick={() =>
                        setExpandedAppt(isExpanded ? null : apt.id)
                      }
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                          isActive
                            ? "bg-cb-ice text-cb-blue"
                            : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        <span className="text-sm font-semibold">
                          {(apt.caller_name || "?")[0].toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 space-y-0.5">
                        <p className="font-semibold text-cb-navy">
                          {apt.caller_name || "Unknown"}{" "}
                          <span className="font-normal text-muted-foreground">
                            &middot; {formatPhone(apt.caller_phone)}
                          </span>
                        </p>
                        <p className="text-[13px] text-muted-foreground">
                          {formatDateTime(apt.start_time)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {serviceType} &middot; 30 min
                        </p>
                      </div>
                    </button>

                    {/* Always-visible action buttons */}
                    <div className="flex shrink-0 items-center gap-2">
                      {isActive ? (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5 border-0 bg-[var(--surface)] text-[12px]"
                            onClick={() => handleStartEdit(apt)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">
                              Reschedule
                            </span>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5 border-0 bg-red-50 text-[12px] text-red-600 hover:bg-red-100 hover:text-red-700"
                            disabled={cancellingId === apt.id}
                            onClick={() => handleCancelAppt(apt.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">
                              {cancellingId === apt.id ? "..." : "Cancel"}
                            </span>
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 border-0 bg-[var(--surface)] text-[12px]"
                          disabled={savingId === apt.id}
                          onClick={() => handleRebook(apt)}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">
                            {savingId === apt.id ? "..." : "Rebook"}
                          </span>
                        </Button>
                      )}
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${
                          statusStyles[apt.status] ||
                          "border-gray-200 bg-gray-50 text-gray-600"
                        }`}
                      >
                        {apt.status}
                      </Badge>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedAppt(isExpanded ? null : apt.id)
                        }
                        className="p-1 text-muted-foreground hover:text-cb-navy"
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded detail panel */}
                  {isExpanded && (
                    <div className="border-t px-5 pb-5 pt-4 space-y-4">
                      {/* Editing bar */}
                      {isEditing && (
                        <div className="rounded-lg border border-[var(--cb-sky)]/30 bg-cb-ice/30 p-4 space-y-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-cb-blue">
                            Reschedule Appointment
                          </p>
                          <div className="flex flex-wrap items-end gap-3">
                            <div>
                              <label className="mb-1 block text-[11px] text-muted-foreground">
                                Date
                              </label>
                              <input
                                type="date"
                                value={editDate}
                                onChange={(e) => setEditDate(e.target.value)}
                                className="rounded-md border bg-white px-3 py-1.5 text-[13px]"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] text-muted-foreground">
                                Time
                              </label>
                              <input
                                type="time"
                                value={editTime}
                                onChange={(e) => setEditTime(e.target.value)}
                                className="rounded-md border bg-white px-3 py-1.5 text-[13px]"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] text-muted-foreground">
                                Service Type
                              </label>
                              <select
                                value={editServiceType}
                                onChange={(e) =>
                                  setEditServiceType(e.target.value)
                                }
                                className="rounded-md border bg-white px-3 py-1.5 text-[13px]"
                              >
                                {SERVICE_TYPES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                className="gap-1.5 text-[12px]"
                                disabled={savingId === apt.id}
                                onClick={() => handleSaveEdit(apt)}
                              >
                                <Check className="h-3.5 w-3.5" />
                                {savingId === apt.id ? "Saving..." : "Save"}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-1.5 border-0 bg-white text-[12px]"
                                onClick={() => setEditingAppt(null)}
                              >
                                <X className="h-3.5 w-3.5" />
                                Discard
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Detail grid */}
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-3">
                          <div className="flex items-start gap-2">
                            <Stethoscope className="mt-0.5 h-3.5 w-3.5 text-cb-blue" />
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                                Appointment Type
                              </p>
                              <p className="text-[13px] text-cb-navy">
                                {serviceType}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <Heart className="mt-0.5 h-3.5 w-3.5 text-cb-blue" />
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                                Provider
                              </p>
                              <p className="text-[13px] text-cb-navy">
                                Dr. Sarah Williams
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                Primary Care
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <Clock className="mt-0.5 h-3.5 w-3.5 text-cb-blue" />
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                                Date & Time
                              </p>
                              <p className="text-[13px] text-cb-navy">
                                {formatDateTime(apt.start_time)}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                Duration: 30 minutes
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-start gap-2">
                            <MapPinned className="mt-0.5 h-3.5 w-3.5 text-cb-blue" />
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                                Location
                              </p>
                              <p className="text-[13px] text-cb-navy">
                                Carebridge Health — Princeton Medical Center
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                1 Plainsboro Rd, Plainsboro, NJ 08536
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                Building A, Suite 204
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <Phone className="mt-0.5 h-3.5 w-3.5 text-cb-blue" />
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                                Patient Contact
                              </p>
                              <p className="text-[13px] text-cb-navy">
                                {formatPhone(apt.caller_phone)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <FileText className="mt-0.5 h-3.5 w-3.5 text-cb-blue" />
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                                Booking Reference
                              </p>
                              <p className="text-[11px] font-mono text-muted-foreground">
                                ID #{apt.id}
                                {apt.created_at &&
                                  ` · Booked ${formatDate(apt.created_at)}`}
                              </p>
                              {apt.call_log_id && (
                                <Link
                                  href={`/calls/${apt.call_log_id}`}
                                  className="text-[11px] font-medium text-cb-blue hover:underline"
                                >
                                  View related call →
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Pre-visit instructions */}
                      {isActive && (
                        <div className="rounded-md bg-cb-ice/50 px-3 py-2.5">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-cb-blue">
                            Pre-Visit Instructions
                          </p>
                          <p className="mt-0.5 text-[12px] text-cb-navy/70">
                            Please arrive 15 minutes early. Bring photo ID,
                            insurance card, and a list of current medications. If
                            this is a follow-up, bring any relevant test results
                            or imaging reports.
                          </p>
                        </div>
                      )}

                      {/* Cancelled notice */}
                      {apt.status === "cancelled" && (
                        <div className="rounded-md bg-red-50/50 px-3 py-2.5">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-red-500">
                            Cancelled
                          </p>
                          <p className="mt-0.5 text-[12px] text-red-600/70">
                            This appointment was cancelled. Use the Rebook
                            button to restore it.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No appointments found.</p>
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
