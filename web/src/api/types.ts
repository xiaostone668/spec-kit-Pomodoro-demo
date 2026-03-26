export type TaskStatus = "todo" | "doing" | "done";
export type FocusSessionType = "work" | "short_break" | "long_break";
export type FocusSessionState = "running" | "paused" | "completed" | "cancelled";
export type StatsPeriod = "today" | "week" | "month";

export interface ApiResponse<T> {
  data: T;
}

export interface Project {
  id: number;
  name: string;
  isArchived: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: number;
  projectId: number;
  title: string;
  status: TaskStatus;
  estimatedPomos: number;
  createdAt: string;
  updatedAt: string;
}

export interface FocusSession {
  id: number;
  taskId: number;
  sessionType: FocusSessionType;
  state: FocusSessionState;
  startedAt: string;
  endsAt: string;
  pausedAt: string | null;
  remainingSec: number | null;
  completedAt: string | null;
  cancelledAt: string | null;
  durationSnapshotMin: number;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  workMin: number;
  shortBreakMin: number;
  longBreakMin: number;
  longBreakEvery: number;
  updatedAt: string;
}

export interface StatsOverview {
  period: StatsPeriod;
  completedPomos: number;
  focusMinutes: number;
}

