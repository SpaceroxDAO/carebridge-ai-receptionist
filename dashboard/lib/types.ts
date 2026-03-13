export interface CallLog {
  id: number;
  vapi_call_id: string | null;
  caller_phone: string;
  caller_name: string;
  started_at: string | null;
  ended_at: string | null;
  duration_seconds: number;
  summary: string;
  transcript: TranscriptTurn[];
  outcome: string;
  structured_outputs: string | null;
  created_at: string | null;
  // Joined in detail view
  appointments?: Appointment[];
  messages?: Message[];
}

export interface TranscriptTurn {
  role: string;
  message?: string;
  content?: string;
}

export interface Appointment {
  id: number;
  google_event_id: string | null;
  caller_phone: string;
  caller_name: string;
  start_time: string | null;
  end_time: string | null;
  status: string;
  call_log_id: number | null;
  created_at: string | null;
}

export interface Message {
  id: number;
  caller_phone: string;
  caller_name: string;
  message_text: string;
  urgency: string;
  call_log_id: number | null;
  created_at: string | null;
}

export interface Stats {
  calls_today: number;
  calls_this_week: number;
  active_appointments: number;
  total_messages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
}
