import type { Stats, PaginatedResponse, CallLog, Appointment, Message } from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const HEADERS: Record<string, string> = {
  "ngrok-skip-browser-warning": "true",
};

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    cache: "no-store",
    headers: HEADERS,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return res.json();
}

async function patch<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "PATCH",
    headers: { ...HEADERS, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return res.json();
}

async function del(path: string): Promise<void> {
  const res = await fetch(`${BASE}${path}`, {
    method: "DELETE",
    headers: HEADERS,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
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

export function fetchAppointments(page = 1, status = "", name = "") {
  const params = new URLSearchParams({ page: String(page) });
  if (status) params.set("status", status);
  if (name) params.set("name", name);
  return get<PaginatedResponse<Appointment>>(`/api/appointments?${params}`);
}

export function fetchAppointment(id: number) {
  return get<Appointment & { call_summary?: string }>(`/api/appointments/${id}`);
}

export function updateAppointment(
  id: number,
  data: { start_time?: string; end_time?: string; status?: string; caller_name?: string }
) {
  return patch<Appointment>(`/api/appointments/${id}`, data);
}

export function cancelAppointment(id: number) {
  return del(`/api/appointments/${id}`);
}
