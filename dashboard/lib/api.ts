import type { Stats, PaginatedResponse, CallLog, Appointment, Message } from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return res.json();
}

export function fetchStats() {
  return get<Stats>("/api/stats");
}

export function fetchCalls(page = 1, search = "", outcome = "") {
  const params = new URLSearchParams({ page: String(page) });
  if (search) params.set("search", search);
  if (outcome) params.set("outcome", outcome);
  return get<PaginatedResponse<CallLog>>(`/api/calls?${params}`);
}

export function fetchCall(id: number) {
  return get<CallLog>(`/api/calls/${id}`);
}

export function fetchMessages(page = 1, urgency = "") {
  const params = new URLSearchParams({ page: String(page) });
  if (urgency) params.set("urgency", urgency);
  return get<PaginatedResponse<Message>>(`/api/messages?${params}`);
}

export function fetchAppointments(page = 1, status = "") {
  const params = new URLSearchParams({ page: String(page) });
  if (status) params.set("status", status);
  return get<PaginatedResponse<Appointment>>(`/api/appointments?${params}`);
}
