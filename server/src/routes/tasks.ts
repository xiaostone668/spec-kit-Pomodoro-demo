import { Router } from "express";
import { db, nextId, saveDb } from "../db/client.js";
import { fail, ok } from "../utils/http.js";
import { TaskStatus } from "../types.js";

export const tasksRouter = Router();

tasksRouter.get("/", (req, res) => {
  const projectId = req.query.projectId ? Number(req.query.projectId) : undefined;
  const status = req.query.status ? (String(req.query.status) as TaskStatus) : undefined;
  const rows = db.tasks
    .filter((t) => (projectId ? t.projectId === projectId : true))
    .filter((t) => (status ? t.status === status : true))
    .sort((a, b) => b.id - a.id);
  ok(res, rows);
});

tasksRouter.post("/", (req, res) => {
  const projectId = Number(req.body?.projectId);
  const title = String(req.body?.title ?? "").trim();
  const estimatedPomos = Number(req.body?.estimatedPomos ?? 1);
  if (!projectId || !title) return fail(res, 400, "VALIDATION_ERROR", "projectId and title are required");
  const project = db.projects.find((p) => p.id === projectId && p.deletedAt === null);
  if (!project) return fail(res, 404, "PROJECT_NOT_FOUND", "project not found");
  const now = new Date().toISOString();
  const row = {
    id: nextId("tasks"),
    projectId,
    title,
    status: "todo" as TaskStatus,
    estimatedPomos: Math.max(0, estimatedPomos),
    createdAt: now,
    updatedAt: now
  };
  db.tasks.push(row);
  saveDb();
  ok(res, row);
});

tasksRouter.patch("/:id", (req, res) => {
  const id = Number(req.params.id);
  const title = req.body?.title ? String(req.body.title).trim() : undefined;
  const estimatedPomos = req.body?.estimatedPomos;
  const existing = db.tasks.find((t) => t.id === id);
  if (!existing) return fail(res, 404, "TASK_NOT_FOUND", "task not found");
  if (title !== undefined) existing.title = title;
  if (estimatedPomos !== undefined) existing.estimatedPomos = Math.max(0, Number(estimatedPomos));
  existing.updatedAt = new Date().toISOString();
  saveDb();
  ok(res, existing);
});

tasksRouter.post("/:id/status", (req, res) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status ?? "") as TaskStatus;
  if (!["todo", "doing", "done"].includes(status)) {
    return fail(res, 400, "VALIDATION_ERROR", "invalid status");
  }
  const existing = db.tasks.find((t) => t.id === id);
  if (!existing) return fail(res, 404, "TASK_NOT_FOUND", "task not found");
  existing.status = status;
  existing.updatedAt = new Date().toISOString();
  saveDb();
  ok(res, existing);
});

tasksRouter.get("/:taskId/subtasks", (req, res) => {
  const taskId = Number(req.params.taskId);
  const rows = db.subtasks.filter((s) => s.taskId === taskId).sort((a, b) => a.id - b.id);
  ok(res, rows);
});

tasksRouter.post("/:taskId/subtasks", (req, res) => {
  const taskId = Number(req.params.taskId);
  const title = String(req.body?.title ?? "").trim();
  if (!title) return fail(res, 400, "VALIDATION_ERROR", "title is required");
  const task = db.tasks.find((t) => t.id === taskId);
  if (!task) return fail(res, 404, "TASK_NOT_FOUND", "task not found");
  const now = new Date().toISOString();
  const row = {
    id: nextId("subtasks"),
    taskId,
    title,
    isDone: false,
    createdAt: now,
    updatedAt: now
  };
  db.subtasks.push(row);
  saveDb();
  ok(res, row);
});

export const subtasksRouter = Router();

subtasksRouter.patch("/:id", (req, res) => {
  const id = Number(req.params.id);
  const title = req.body?.title ? String(req.body.title).trim() : undefined;
  const isDone = req.body?.isDone;
  const existing = db.subtasks.find((s) => s.id === id);
  if (!existing) return fail(res, 404, "SUBTASK_NOT_FOUND", "subtask not found");
  if (title !== undefined) existing.title = title;
  if (isDone !== undefined) existing.isDone = Boolean(isDone);
  existing.updatedAt = new Date().toISOString();
  saveDb();
  ok(res, existing);
});

subtasksRouter.post("/:id/toggle-done", (req, res) => {
  const id = Number(req.params.id);
  const existing = db.subtasks.find((s) => s.id === id);
  if (!existing) return fail(res, 404, "SUBTASK_NOT_FOUND", "subtask not found");
  existing.isDone = !existing.isDone;
  existing.updatedAt = new Date().toISOString();
  saveDb();
  ok(res, existing);
});
