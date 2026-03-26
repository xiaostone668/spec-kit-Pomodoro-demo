import path from "node:path";
import fs from "node:fs";
import { SessionState, SessionType, TaskStatus } from "../types.js";

const dataDir = path.resolve(process.cwd(), "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, "pomodoro.json");

export interface ProjectRow {
  id: number;
  name: string;
  isArchived: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskRow {
  id: number;
  projectId: number;
  title: string;
  status: TaskStatus;
  estimatedPomos: number;
  createdAt: string;
  updatedAt: string;
}

export interface SubtaskRow {
  id: number;
  taskId: number;
  title: string;
  isDone: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FocusSessionRow {
  id: number;
  taskId: number;
  sessionType: SessionType;
  state: SessionState;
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

export interface SettingsRow {
  workMin: number;
  shortBreakMin: number;
  longBreakMin: number;
  longBreakEvery: number;
  updatedAt: string;
}

interface DbFile {
  counters: {
    projects: number;
    tasks: number;
    subtasks: number;
    focusSessions: number;
  };
  settings: SettingsRow;
  projects: ProjectRow[];
  tasks: TaskRow[];
  subtasks: SubtaskRow[];
  focusSessions: FocusSessionRow[];
}

function nowIso(): string {
  return new Date().toISOString();
}

function defaultDb(): DbFile {
  return {
    counters: { projects: 0, tasks: 0, subtasks: 0, focusSessions: 0 },
    settings: {
      workMin: 25,
      shortBreakMin: 5,
      longBreakMin: 15,
      longBreakEvery: 4,
      updatedAt: nowIso()
    },
    projects: [],
    tasks: [],
    subtasks: [],
    focusSessions: []
  };
}

export let db: DbFile = defaultDb();

export function saveDb(): void {
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), "utf8");
}

export function nextId(key: keyof DbFile["counters"]): number {
  db.counters[key] += 1;
  return db.counters[key];
}

export function initDb(): void {
  if (!fs.existsSync(dbPath)) {
    db = defaultDb();
    saveDb();
    return;
  }
  try {
    const text = fs.readFileSync(dbPath, "utf8");
    db = { ...defaultDb(), ...JSON.parse(text) } as DbFile;
  } catch {
    db = defaultDb();
    saveDb();
  }
}
