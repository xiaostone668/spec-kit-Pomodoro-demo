export type TaskStatus = "todo" | "doing" | "done";
export type SessionType = "work" | "short_break" | "long_break";
export type SessionState = "running" | "paused" | "completed" | "cancelled";
export type StatsPeriod = "today" | "week" | "month";

export interface ApiErrorShape {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}
