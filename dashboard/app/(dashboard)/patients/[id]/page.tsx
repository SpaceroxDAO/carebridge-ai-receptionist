"use client";

import { use, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  MapPin,
  Shield,
  Heart,
  AlertTriangle,
  Calendar,
  Pill,
  FlaskConical,
  Activity,
  Syringe,
  FileText,
  Clock,
  ChevronDown,
  ChevronUp,
  Pencil,
  Trash2,
  X,
  Check,
  MapPinned,
  Stethoscope,
  RotateCcw,
} from "lucide-react";
import {
  patients,
  encounters,
  medications,
  labResults,
  claims,
  adamBoyleVitals,
  adamBoyleImmunizations,
} from "@/lib/mock-data";
import type { Vital, Immunization } from "@/lib/mock-data";
import { fetchAppointments, updateAppointment, cancelAppointment } from "@/lib/api";
import type { Appointment } from "@/lib/types";

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateTime(d: string) {
  return new Date(d).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const flagStyles: Record<string, string> = {
  normal: "",
  high: "text-red-600 font-semibold",
  low: "text-amber-600 font-semibold",
  critical: "text-red-700 font-bold",
};

const apptStatusStyles: Record<string, string> = {
  booked: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rescheduled: "border-amber-200 bg-amber-50 text-amber-700",
  cancelled: "border-red-200 bg-red-50 text-red-700",
};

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

const getServiceType = (id: number) => SERVICE_TYPES[id % SERVICE_TYPES.length];

export default function PatientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const patient = patients.find((p) => p.id === id);

  const [liveAppointments, setLiveAppointments] = useState<Appointment[]>([]);
  const [apptLoading, setApptLoading] = useState(false);
  const [expandedAppt, setExpandedAppt] = useState<number | null>(null);
  const [editingAppt, setEditingAppt] = useState<number | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);

  const loadAppointments = useCallback(() => {
    if (!patient) return;
    setApptLoading(true);
    fetchAppointments(1, "", `${patient.firstName} ${patient.lastName}`)
      .then((res) => setLiveAppointments(res.data))
      .catch(() => {})
      .finally(() => setApptLoading(false));
  }, [patient]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleCancelAppt = async (id: number) => {
    setCancellingId(id);
    try {
      await cancelAppointment(id);
      loadAppointments();
      setExpandedAppt(null);
    } catch { /* noop */ }
    setCancellingId(null);
  };

  const handleRebook = async (a: Appointment) => {
    setSavingId(a.id);
    try {
      await updateAppointment(a.id, { status: "booked" });
      loadAppointments();
    } catch { /* noop */ }
    setSavingId(null);
  };

  const handleStartEdit = (a: Appointment) => {
    setEditingAppt(a.id);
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
      loadAppointments();
    } catch { /* noop */ }
    setSavingId(null);
  };

  if (!patient) {
    return (
      <div className="space-y-4">
        <Link
          href="/patients"
          className="inline-flex items-center gap-1 text-sm text-cb-blue hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Patients
        </Link>
        <p className="text-muted-foreground">Patient not found.</p>
      </div>
    );
  }

  const patientEncounters = encounters.filter((e) => e.mrn === patient.mrn);
  const patientMeds = medications.filter((m) => m.mrn === patient.mrn);
  const patientLabs = labResults.filter((l) => l.mrn === patient.mrn);
  const patientClaims = claims.filter((c) => c.mrn === patient.mrn);

  // Vitals and immunizations — only Adam Boyle has detailed data
  const vitals: Vital[] =
    patient.id === "P-10000" ? adamBoyleVitals : [];
  const immunizations: Immunization[] =
    patient.id === "P-10000" ? adamBoyleImmunizations : [];

  const age = Math.floor(
    (Date.now() - new Date(patient.dob).getTime()) / 31557600000
  );

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        href="/patients"
        className="inline-flex items-center gap-1 text-sm text-cb-blue hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Patients
      </Link>

      {/* Patient header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--cb-navy)] via-[var(--cb-navy)] to-[var(--cb-blue)] px-8 py-7 text-white">
        <div className="relative z-10 flex items-start gap-6">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-2xl font-bold">
            {patient.firstName[0]}
            {patient.lastName[0]}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold tracking-tight">
                {patient.lastName}, {patient.firstName}
              </h2>
              <Badge
                variant="outline"
                className={`text-[11px] ${
                  patient.status === "active"
                    ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-200"
                    : "border-white/20 bg-white/10 text-white/60"
                }`}
              >
                {patient.status}
              </Badge>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-white/70">
              <span className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" />
                {patient.gender}, {age} yrs &middot; DOB{" "}
                {formatDate(patient.dob)}
              </span>
              <span className="flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" />
                {patient.mrn}
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" />
                {patient.phone}
              </span>
              <span className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" />
                {patient.email}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap gap-x-6 gap-y-1 text-sm text-white/70">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                {patient.address}
              </span>
              <span className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5" />
                {patient.insurance}
              </span>
              <span className="flex items-center gap-1.5">
                <Heart className="h-3.5 w-3.5" />
                PCP: {patient.pcp}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick info row: conditions + allergies */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-cb-navy">
              <Activity className="h-4 w-4 text-cb-blue" />
              Active Conditions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {patient.conditions.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {patient.conditions.map((c) => (
                  <Badge
                    key={c}
                    variant="outline"
                    className="border-cb-sky/30 bg-cb-ice text-[11px] text-cb-blue"
                  >
                    {c}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No active conditions
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-cb-navy">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              Allergies
            </CardTitle>
          </CardHeader>
          <CardContent>
            {patient.allergies.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {patient.allergies.map((a) => (
                  <Badge
                    key={a}
                    variant="outline"
                    className="border-red-200 bg-red-50 text-[11px] text-red-600"
                  >
                    {a}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">NKDA</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Appointments — REAL data from API */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold text-cb-navy">
            <Calendar className="h-4 w-4 text-cb-blue" />
            Appointments
            <Badge variant="outline" className="ml-1 border-cb-sky/30 bg-cb-ice text-[10px] text-cb-blue">
              Live
            </Badge>
            <span className="ml-auto text-[11px] font-normal text-muted-foreground">
              {liveAppointments.filter((a) => a.status === "booked" || a.status === "rescheduled").length} upcoming
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {apptLoading ? (
            <p className="text-sm text-muted-foreground">Loading appointments...</p>
          ) : liveAppointments.length > 0 ? (
            <div className="space-y-2">
              {liveAppointments.map((a) => {
                const isExpanded = expandedAppt === a.id;
                const isEditing = editingAppt === a.id;
                const isActive = a.status === "booked" || a.status === "rescheduled";
                const serviceType = getServiceType(a.id);
                return (
                  <div
                    key={a.id}
                    className={`rounded-lg border transition-all ${
                      isExpanded
                        ? "border-[var(--cb-sky)]/40 bg-white shadow-md"
                        : "border-transparent bg-[var(--surface)]"
                    }`}
                  >
                    {/* Header row with always-visible actions */}
                    <div className="flex items-center gap-2 px-4 py-3">
                      <button
                        type="button"
                        className="flex flex-1 items-center gap-3 text-left"
                        onClick={() => setExpandedAppt(isExpanded ? null : a.id)}
                      >
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          isActive ? "bg-cb-ice text-cb-blue" : "bg-gray-100 text-gray-400"
                        }`}>
                          <Calendar className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-[13px] font-medium text-cb-navy">
                            {a.start_time ? formatDateTime(a.start_time) : "TBD"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {serviceType} &middot; 30 min
                          </p>
                        </div>
                      </button>
                      <div className="flex shrink-0 items-center gap-2">
                        {isActive ? (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1.5 border-0 bg-white text-[12px]"
                              onClick={() => handleStartEdit(a)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Reschedule</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1.5 border-0 bg-red-50 text-[12px] text-red-600 hover:bg-red-100 hover:text-red-700"
                              disabled={cancellingId === a.id}
                              onClick={() => handleCancelAppt(a.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">
                                {cancellingId === a.id ? "..." : "Cancel"}
                              </span>
                            </Button>
                          </>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5 border-0 bg-white text-[12px]"
                            disabled={savingId === a.id}
                            onClick={() => handleRebook(a)}
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">
                              {savingId === a.id ? "..." : "Rebook"}
                            </span>
                          </Button>
                        )}
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${apptStatusStyles[a.status] || "border-gray-200 bg-gray-50 text-gray-600"}`}
                        >
                          {a.status}
                        </Badge>
                        <button
                          type="button"
                          onClick={() => setExpandedAppt(isExpanded ? null : a.id)}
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
                      <div className="border-t px-4 pb-4 pt-3 space-y-4">
                        {/* Editing bar */}
                        {isEditing && (
                          <div className="rounded-lg border border-[var(--cb-sky)]/30 bg-cb-ice/30 p-4 space-y-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-cb-blue">
                              Reschedule Appointment
                            </p>
                            <div className="flex flex-wrap items-end gap-3">
                              <div>
                                <label className="mb-1 block text-[11px] text-muted-foreground">Date</label>
                                <input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)}
                                  className="rounded-md border bg-white px-3 py-1.5 text-[13px]" />
                              </div>
                              <div>
                                <label className="mb-1 block text-[11px] text-muted-foreground">Time</label>
                                <input type="time" value={editTime} onChange={(e) => setEditTime(e.target.value)}
                                  className="rounded-md border bg-white px-3 py-1.5 text-[13px]" />
                              </div>
                              <div className="flex gap-2">
                                <Button size="sm" className="gap-1.5 text-[12px]" disabled={savingId === a.id}
                                  onClick={() => handleSaveEdit(a)}>
                                  <Check className="h-3.5 w-3.5" />
                                  {savingId === a.id ? "Saving..." : "Save"}
                                </Button>
                                <Button size="sm" variant="outline" className="gap-1.5 border-0 bg-white text-[12px]"
                                  onClick={() => setEditingAppt(null)}>
                                  <X className="h-3.5 w-3.5" /> Discard
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Detail grid */}
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="space-y-2.5">
                            <div className="flex items-start gap-2">
                              <Stethoscope className="mt-0.5 h-3.5 w-3.5 text-cb-blue" />
                              <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                                  Appointment Type
                                </p>
                                <p className="text-[13px] text-cb-navy">{serviceType}</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-2">
                              <Heart className="mt-0.5 h-3.5 w-3.5 text-cb-blue" />
                              <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Provider</p>
                                <p className="text-[13px] text-cb-navy">Dr. Sarah Williams</p>
                                <p className="text-[11px] text-muted-foreground">Primary Care</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-2">
                              <Clock className="mt-0.5 h-3.5 w-3.5 text-cb-blue" />
                              <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Date & Time</p>
                                <p className="text-[13px] text-cb-navy">
                                  {a.start_time ? formatDateTime(a.start_time) : "TBD"}
                                </p>
                                <p className="text-[11px] text-muted-foreground">Duration: 30 minutes</p>
                              </div>
                            </div>
                          </div>
                          <div className="space-y-2.5">
                            <div className="flex items-start gap-2">
                              <MapPinned className="mt-0.5 h-3.5 w-3.5 text-cb-blue" />
                              <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Location</p>
                                <p className="text-[13px] text-cb-navy">Carebridge Health — Princeton Medical Center</p>
                                <p className="text-[11px] text-muted-foreground">1 Plainsboro Rd, Plainsboro, NJ 08536</p>
                                <p className="text-[11px] text-muted-foreground">Building A, Suite 204</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-2">
                              <Phone className="mt-0.5 h-3.5 w-3.5 text-cb-blue" />
                              <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Contact</p>
                                <p className="text-[13px] text-cb-navy">{a.caller_phone || patient.phone}</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-2">
                              <FileText className="mt-0.5 h-3.5 w-3.5 text-cb-blue" />
                              <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Booking Reference</p>
                                <p className="text-[11px] font-mono text-muted-foreground">
                                  ID #{a.id} &middot; {a.created_at ? `Booked ${formatDate(a.created_at)}` : ""}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {isActive && (
                          <div className="rounded-md bg-cb-ice/50 px-3 py-2.5">
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-cb-blue">Pre-Visit Instructions</p>
                            <p className="mt-0.5 text-[12px] text-cb-navy/70">
                              Please arrive 15 minutes early. Bring photo ID, insurance card, and a list of current medications. If this is a follow-up, bring any relevant test results or imaging reports.
                            </p>
                          </div>
                        )}

                        {a.status === "cancelled" && (
                          <div className="rounded-md bg-red-50/50 px-3 py-2.5">
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-red-500">Cancelled</p>
                            <p className="mt-0.5 text-[12px] text-red-600/70">
                              This appointment was cancelled. Use the Rebook button to restore it.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No appointments found.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Vitals */}
      {vitals.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-cb-navy">
              <Activity className="h-4 w-4 text-emerald-600" />
              Vitals History
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b text-[10px] uppercase tracking-wide text-muted-foreground">
                    <th className="px-4 py-2.5 text-left font-semibold">Date</th>
                    <th className="px-4 py-2.5 text-right font-semibold">BP</th>
                    <th className="px-4 py-2.5 text-right font-semibold">HR</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Temp</th>
                    <th className="px-4 py-2.5 text-right font-semibold">RR</th>
                    <th className="px-4 py-2.5 text-right font-semibold">O2 Sat</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Weight</th>
                    <th className="px-4 py-2.5 text-right font-semibold">BMI</th>
                  </tr>
                </thead>
                <tbody>
                  {vitals.map((v) => (
                    <tr
                      key={v.date}
                      className="border-b last:border-0 hover:bg-[var(--surface)] transition-colors"
                    >
                      <td className="px-4 py-2.5 font-medium text-cb-navy">
                        {formatDate(v.date)}
                      </td>
                      <td className="px-4 py-2.5 text-right">{v.bp}</td>
                      <td className="px-4 py-2.5 text-right">{v.hr} bpm</td>
                      <td className="px-4 py-2.5 text-right">{v.temp}</td>
                      <td className="px-4 py-2.5 text-right">{v.rr}</td>
                      <td className="px-4 py-2.5 text-right">{v.o2sat}%</td>
                      <td className="px-4 py-2.5 text-right">{v.weight}</td>
                      <td className="px-4 py-2.5 text-right">{v.bmi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Encounters */}
      {patientEncounters.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-cb-navy">
              <FileText className="h-4 w-4 text-cb-blue" />
              Visit History
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {patientEncounters.map((enc) => (
              <div
                key={enc.id}
                className="rounded-lg bg-[var(--surface)] p-4 space-y-2"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[13px] font-semibold text-cb-navy">
                      {enc.type} — {enc.department}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(enc.date)} &middot; {enc.provider}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-[10px] ${
                      enc.status === "completed"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : enc.status === "scheduled"
                        ? "border-cb-sky/30 bg-cb-ice text-cb-blue"
                        : "border-amber-200 bg-amber-50 text-amber-700"
                    }`}
                  >
                    {enc.status}
                  </Badge>
                </div>
                {enc.chiefComplaint && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-cb-blue">
                      Chief Complaint
                    </p>
                    <p className="text-[13px] text-muted-foreground">
                      {enc.chiefComplaint}
                    </p>
                  </div>
                )}
                {enc.assessment && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-cb-blue">
                      Assessment
                    </p>
                    <p className="text-[13px] text-muted-foreground">
                      {enc.assessment}
                    </p>
                  </div>
                )}
                {enc.plan && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-cb-blue">
                      Plan
                    </p>
                    <p className="text-[13px] text-muted-foreground">
                      {enc.plan}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Medications */}
      {patientMeds.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-cb-navy">
              <Pill className="h-4 w-4 text-violet-600" />
              Current Medications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {patientMeds
              .filter((m) => m.status === "active")
              .map((rx) => (
                <div
                  key={rx.id}
                  className="flex items-center justify-between rounded-lg bg-[var(--surface)] px-4 py-3"
                >
                  <div>
                    <p className="text-[13px] font-medium text-cb-navy">
                      {rx.medication}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {rx.dosage} &middot; {rx.frequency}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      Prescribed by {rx.prescriber} &middot; Started{" "}
                      {formatDate(rx.startDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">
                      {rx.refills} refills
                    </p>
                    <Badge
                      variant="outline"
                      className="border-emerald-200 bg-emerald-50 text-[10px] text-emerald-700"
                    >
                      active
                    </Badge>
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>
      )}

      {/* Lab Results */}
      {patientLabs.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-cb-navy">
              <FlaskConical className="h-4 w-4 text-amber-600" />
              Lab Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {patientLabs.map((lab) => (
              <div key={lab.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-semibold text-cb-navy">
                      {lab.testName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Ordered by {lab.orderedBy} &middot;{" "}
                      {formatDate(lab.orderDate)}
                      {lab.resultDate &&
                        ` · Resulted ${formatDate(lab.resultDate)}`}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-[10px] ${
                      lab.status === "completed"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-amber-200 bg-amber-50 text-amber-700"
                    }`}
                  >
                    {lab.status}
                  </Badge>
                </div>
                {lab.results.length > 0 && (
                  <div className="rounded-lg bg-[var(--surface)] p-3">
                    <table className="w-full text-[13px]">
                      <thead>
                        <tr className="text-[10px] uppercase tracking-wide text-muted-foreground">
                          <th className="pb-1.5 text-left font-semibold">
                            Test
                          </th>
                          <th className="pb-1.5 text-right font-semibold">
                            Result
                          </th>
                          <th className="pb-1.5 text-right font-semibold">
                            Unit
                          </th>
                          <th className="pb-1.5 text-right font-semibold">
                            Ref Range
                          </th>
                          <th className="pb-1.5 text-right font-semibold">
                            Flag
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {lab.results.map((r) => (
                          <tr
                            key={r.name}
                            className="border-t border-white/60"
                          >
                            <td className="py-1.5">{r.name}</td>
                            <td
                              className={`py-1.5 text-right ${flagStyles[r.flag]}`}
                            >
                              {r.value}
                            </td>
                            <td className="py-1.5 text-right text-muted-foreground">
                              {r.unit}
                            </td>
                            <td className="py-1.5 text-right text-muted-foreground">
                              {r.range}
                            </td>
                            <td className="py-1.5 text-right">
                              {r.flag !== "normal" && (
                                <Badge
                                  variant="outline"
                                  className={`text-[10px] ${
                                    r.flag === "high"
                                      ? "border-red-200 bg-red-50 text-red-600"
                                      : r.flag === "low"
                                      ? "border-amber-200 bg-amber-50 text-amber-600"
                                      : "border-red-300 bg-red-100 text-red-700"
                                  }`}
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
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Immunizations */}
      {immunizations.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-cb-navy">
              <Syringe className="h-4 w-4 text-teal-600" />
              Immunization Record
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b text-[10px] uppercase tracking-wide text-muted-foreground">
                    <th className="px-4 py-2.5 text-left font-semibold">
                      Vaccine
                    </th>
                    <th className="px-4 py-2.5 text-left font-semibold">
                      Date
                    </th>
                    <th className="px-4 py-2.5 text-left font-semibold">
                      Site
                    </th>
                    <th className="px-4 py-2.5 text-left font-semibold">
                      Lot #
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {immunizations.map((imm) => (
                    <tr
                      key={imm.vaccine}
                      className="border-b last:border-0 hover:bg-[var(--surface)] transition-colors"
                    >
                      <td className="px-4 py-2.5 font-medium text-cb-navy">
                        {imm.vaccine}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {formatDate(imm.date)}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {imm.site}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">
                        {imm.lot}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Billing History */}
      {patientClaims.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-cb-navy">
              <FileText className="h-4 w-4 text-violet-600" />
              Billing History
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b text-[10px] uppercase tracking-wide text-muted-foreground">
                    <th className="px-4 py-2.5 text-left font-semibold">
                      Date
                    </th>
                    <th className="px-4 py-2.5 text-left font-semibold">
                      Service
                    </th>
                    <th className="px-4 py-2.5 text-left font-semibold">
                      Provider
                    </th>
                    <th className="px-4 py-2.5 text-right font-semibold">
                      Billed
                    </th>
                    <th className="px-4 py-2.5 text-right font-semibold">
                      Paid
                    </th>
                    <th className="px-4 py-2.5 text-right font-semibold">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {patientClaims.map((c) => (
                    <tr
                      key={c.id}
                      className="border-b last:border-0 hover:bg-[var(--surface)] transition-colors"
                    >
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {formatDate(c.serviceDate)}
                      </td>
                      <td className="px-4 py-2.5">
                        <p className="text-cb-navy">{c.description}</p>
                        <p className="text-[10px] text-muted-foreground">
                          CPT {c.cptCode}
                        </p>
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {c.provider}
                      </td>
                      <td className="px-4 py-2.5 text-right font-medium">
                        ${c.billed.toLocaleString()}
                      </td>
                      <td className="px-4 py-2.5 text-right font-medium">
                        {c.paid > 0 ? `$${c.paid.toLocaleString()}` : "—"}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${
                            c.status === "paid"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : c.status === "pending"
                              ? "border-amber-200 bg-amber-50 text-amber-700"
                              : "border-red-200 bg-red-50 text-red-700"
                          }`}
                        >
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
      )}
    </div>
  );
}
