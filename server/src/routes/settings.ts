import { Router } from "express";
import { db, saveDb } from "../db/client.js";
import { ok } from "../utils/http.js";

export const settingsRouter = Router();

settingsRouter.get("/", (_req, res) => {
  ok(res, db.settings);
});

settingsRouter.patch("/", (req, res) => {
  const workMin = req.body?.workMin;
  const shortBreakMin = req.body?.shortBreakMin;
  const longBreakMin = req.body?.longBreakMin;
  const longBreakEvery = req.body?.longBreakEvery;
  if (workMin !== undefined) db.settings.workMin = Number(workMin);
  if (shortBreakMin !== undefined) db.settings.shortBreakMin = Number(shortBreakMin);
  if (longBreakMin !== undefined) db.settings.longBreakMin = Number(longBreakMin);
  if (longBreakEvery !== undefined) db.settings.longBreakEvery = Number(longBreakEvery);
  db.settings.updatedAt = new Date().toISOString();
  saveDb();
  ok(res, db.settings);
});
