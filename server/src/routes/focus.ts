import { Router } from "express";
import { db, nextId, saveDb } from "../db/client.js";
import { fail, ok } from "../utils/http.js";

export const focusRouter = Router();

focusRouter.get("/active", (_req, res) => {
  const row = db.focusSessions
    .filter((s) => s.state === "running" || s.state === "paused")
    .sort((a, b) => b.id - a.id)[0];
  ok(res, row ?? null);
});

focusRouter.post("/start", (req, res) => {
  const taskId = Number(req.body?.taskId);
  if (!taskId) return fail(res, 400, "VALIDATION_ERROR", "taskId is required");

  const active = db.focusSessions.find((s) => s.state === "running" || s.state === "paused");
  if (active) {
    return fail(res, 409, "FOCUS_SESSION_ALREADY_ACTIVE", "an active focus session already exists");
  }

  const task = db.tasks.find((t) => t.id === taskId);
  if (!task) return fail(res, 404, "TASK_NOT_FOUND", "task not found");

  const durationMin = db.settings.workMin;
  const now = new Date();
  const row = {
    id: nextId("focusSessions"),
    taskId,
    sessionType: "work" as const,
    state: "running" as const,
    startedAt: now.toISOString(),
    endsAt: new Date(now.getTime() + durationMin * 60 * 1000).toISOString(),
    pausedAt: null,
    remainingSec: null,
    completedAt: null,
    cancelledAt: null,
    durationSnapshotMin: durationMin,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  };
  db.focusSessions.push(row);
  saveDb();
  ok(res, row);
});

focusRouter.post("/pause", (req, res) => {
  const sessionId = Number(req.body?.sessionId);
  const row = db.focusSessions.find((s) => s.id === sessionId);
  if (!row) return fail(res, 404, "SESSION_NOT_FOUND", "session not found");
  if (row.state !== "running") return fail(res, 409, "INVALID_STATE", "session is not running");
  const now = Date.now();
  const endsAt = Date.parse(row.endsAt);
  const remainSec = Math.max(0, Math.floor((endsAt - now) / 1000));
  row.state = "paused";
  row.pausedAt = new Date().toISOString();
  row.remainingSec = remainSec;
  row.updatedAt = new Date().toISOString();
  saveDb();
  ok(res, row);
});

focusRouter.post("/resume", (req, res) => {
  const sessionId = Number(req.body?.sessionId);
  const row = db.focusSessions.find((s) => s.id === sessionId);
  if (!row) return fail(res, 404, "SESSION_NOT_FOUND", "session not found");
  if (row.state !== "paused") return fail(res, 409, "INVALID_STATE", "session is not paused");
  const remainSec = Number(row.remainingSec ?? row.durationSnapshotMin * 60);
  row.state = "running";
  row.pausedAt = null;
  row.endsAt = new Date(Date.now() + remainSec * 1000).toISOString();
  row.updatedAt = new Date().toISOString();
  saveDb();
  ok(res, row);
});

focusRouter.post("/reset", (req, res) => {
  const sessionId = Number(req.body?.sessionId);
  const row = db.focusSessions.find((s) => s.id === sessionId);
  if (!row) return fail(res, 404, "SESSION_NOT_FOUND", "session not found");
  if (!["running", "paused"].includes(row.state)) {
    return fail(res, 409, "INVALID_STATE", "session cannot be reset");
  }
  row.state = "cancelled";
  row.cancelledAt = new Date().toISOString();
  row.updatedAt = new Date().toISOString();
  saveDb();
  ok(res, row);
});

focusRouter.post("/complete", (req, res) => {
  const sessionId = Number(req.body?.sessionId);
  const row = db.focusSessions.find((s) => s.id === sessionId);
  if (!row) return fail(res, 404, "SESSION_NOT_FOUND", "session not found");
  if (!["running", "paused"].includes(row.state)) {
    return fail(res, 409, "INVALID_STATE", "session cannot be completed");
  }
  row.state = "completed";
  row.completedAt = new Date().toISOString();
  row.updatedAt = new Date().toISOString();
  saveDb();
  ok(res, row);
});
