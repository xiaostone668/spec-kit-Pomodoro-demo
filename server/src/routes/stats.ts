import { Router } from "express";
import { db } from "../db/client.js";
import { fail, ok } from "../utils/http.js";

export const statsRouter = Router();

statsRouter.get("/overview", (req, res) => {
  const period = String(req.query.period ?? "today");
  if (!["today", "week", "month"].includes(period)) return fail(res, 400, "VALIDATION_ERROR", "period must be today/week/month");
  const rows = completedWorkSessions(period);
  const completedPomos = rows.length;
  const focusMinutes = rows.reduce((sum, s) => sum + s.durationSnapshotMin, 0);

  ok(res, {
    period,
    completedPomos,
    focusMinutes
  });
});

statsRouter.get("/by-project", (req, res) => {
  const period = String(req.query.period ?? "today");
  if (!["today", "week", "month"].includes(period)) return fail(res, 400, "VALIDATION_ERROR", "period must be today/week/month");
  const sessions = completedWorkSessions(period);
  const map = new Map<number, { projectId: number; projectName: string; completedPomos: number; focusMinutes: number }>();
  for (const s of sessions) {
    const task = db.tasks.find((t) => t.id === s.taskId);
    if (!task) continue;
    const project = db.projects.find((p) => p.id === task.projectId);
    if (!project) continue;
    const existing = map.get(project.id) ?? {
      projectId: project.id,
      projectName: project.name,
      completedPomos: 0,
      focusMinutes: 0
    };
    existing.completedPomos += 1;
    existing.focusMinutes += s.durationSnapshotMin;
    map.set(project.id, existing);
  }
  const rows = Array.from(map.values()).sort((a, b) => b.focusMinutes - a.focusMinutes);

  ok(res, rows);
});

statsRouter.get("/top-tasks", (req, res) => {
  const period = String(req.query.period ?? "today");
  const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 5)));
  if (!["today", "week", "month"].includes(period)) return fail(res, 400, "VALIDATION_ERROR", "period must be today/week/month");
  const sessions = completedWorkSessions(period);
  const map = new Map<number, { taskId: number; taskTitle: string; completedPomos: number; focusMinutes: number }>();
  for (const s of sessions) {
    const task = db.tasks.find((t) => t.id === s.taskId);
    if (!task) continue;
    const existing = map.get(task.id) ?? {
      taskId: task.id,
      taskTitle: task.title,
      completedPomos: 0,
      focusMinutes: 0
    };
    existing.completedPomos += 1;
    existing.focusMinutes += s.durationSnapshotMin;
    map.set(task.id, existing);
  }
  const rows = Array.from(map.values())
    .sort((a, b) => b.completedPomos - a.completedPomos || b.focusMinutes - a.focusMinutes)
    .slice(0, limit);
  ok(res, rows);
});

function completedWorkSessions(period: string) {
  const now = new Date();
  const start = new Date(now);
  if (period === "today") start.setHours(0, 0, 0, 0);
  if (period === "week") {
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);
  }
  if (period === "month") {
    start.setDate(now.getDate() - 29);
    start.setHours(0, 0, 0, 0);
  }
  return db.focusSessions.filter((s) => {
    if (s.sessionType !== "work" || s.state !== "completed" || !s.completedAt) return false;
    return new Date(s.completedAt) >= start;
  });
}
