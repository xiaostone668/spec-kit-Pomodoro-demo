import { Router } from "express";
import { db, nextId, saveDb } from "../db/client.js";
import { fail, ok } from "../utils/http.js";

export const projectsRouter = Router();

projectsRouter.get("/", (req, res) => {
  const includeArchived = req.query.includeArchived === "true";
  const rows = db.projects
    .filter((p) => p.deletedAt === null)
    .filter((p) => (includeArchived ? true : !p.isArchived))
    .sort((a, b) => b.id - a.id);
  ok(res, rows);
});

projectsRouter.post("/", (req, res) => {
  const name = String(req.body?.name ?? "").trim();
  if (!name) return fail(res, 400, "VALIDATION_ERROR", "name is required");
  const now = new Date().toISOString();
  const row = {
    id: nextId("projects"),
    name,
    isArchived: false,
    deletedAt: null,
    createdAt: now,
    updatedAt: now
  };
  db.projects.push(row);
  saveDb();
  ok(res, row);
});

projectsRouter.patch("/:id", (req, res) => {
  const id = Number(req.params.id);
  const name = req.body?.name ? String(req.body.name).trim() : undefined;
  if (!id) return fail(res, 400, "VALIDATION_ERROR", "invalid project id");
  if (name !== undefined && !name) return fail(res, 400, "VALIDATION_ERROR", "name cannot be empty");
  const existing = db.projects.find((p) => p.id === id);
  if (!existing) return fail(res, 404, "PROJECT_NOT_FOUND", "project not found");
  if (name !== undefined) existing.name = name;
  existing.updatedAt = new Date().toISOString();
  saveDb();
  ok(res, existing);
});

projectsRouter.post("/:id/archive", (req, res) => {
  const id = Number(req.params.id);
  const row = db.projects.find((p) => p.id === id);
  if (!row) return fail(res, 404, "PROJECT_NOT_FOUND", "project not found");
  row.isArchived = true;
  row.updatedAt = new Date().toISOString();
  saveDb();
  ok(res, row);
});

projectsRouter.post("/:id/restore", (req, res) => {
  const id = Number(req.params.id);
  const row = db.projects.find((p) => p.id === id);
  if (!row) return fail(res, 404, "PROJECT_NOT_FOUND", "project not found");
  row.isArchived = false;
  row.deletedAt = null;
  row.updatedAt = new Date().toISOString();
  saveDb();
  ok(res, row);
});

projectsRouter.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  const row = db.projects.find((p) => p.id === id);
  if (!row) return fail(res, 404, "PROJECT_NOT_FOUND", "project not found");
  row.deletedAt = new Date().toISOString();
  row.updatedAt = new Date().toISOString();
  saveDb();
  ok(res, row);
});
