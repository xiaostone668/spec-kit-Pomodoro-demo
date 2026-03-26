import express from "express";
import cors from "cors";
import { initDb } from "./db/client.js";
import { projectsRouter } from "./routes/projects.js";
import { focusRouter } from "./routes/focus.js";
import { settingsRouter } from "./routes/settings.js";
import { statsRouter } from "./routes/stats.js";
import { subtasksRouter, tasksRouter } from "./routes/tasks.js";

initDb();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ data: { ok: true } });
});

app.use("/api/focus", focusRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/subtasks", subtasksRouter);
app.use("/api/stats", statsRouter);
app.use("/api/settings", settingsRouter);

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
  console.log(`Pomodoro API listening at http://localhost:${port}`);
});
