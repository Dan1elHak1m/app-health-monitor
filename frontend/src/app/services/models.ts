export interface Monitor {
  id: number;
  name: string;
  url: string;
  interval_sec: number;
  is_up: number;                 // MySQL sends 1 or 0
  last_checked: string | null;
  last_response_ms: number | null;
  uptime_24h: number | null;
}

export interface Check {
  status_code: number | null;
  response_ms: number | null;
  is_up: number;
  checked_at: string;
}

export interface Incident {
  id: number;
  monitor_id: number;
  monitor_name: string;
  url: string;
  started_at: string;
  resolved_at: string | null;
  reason: string | null;
  duration_sec: number;
}