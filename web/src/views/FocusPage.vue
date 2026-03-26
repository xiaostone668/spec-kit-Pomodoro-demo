<template>
  <section class="grid">
    <div class="panel">
      <div class="sectionTitle">工作时段</div>

      <div class="row">
        <div class="label">当前任务</div>
        <select class="select" v-model.number="taskId" :disabled="isLocked">
          <option :value="0" disabled>选择当前任务</option>
          <option v-for="t in store.tasks" :key="t.id" :value="t.id">
            {{ t.title }}
          </option>
        </select>
      </div>

      <div class="row" v-if="projectName">
        <div class="label">所属项目</div>
        <div class="value">{{ projectName }}</div>
      </div>

      <div
        class="timer"
        :class="{ clickable: canStart }"
        role="button"
        tabindex="0"
        @click="startFocus()"
        @keydown.enter.prevent="startFocus()"
        @keydown.space.prevent="startFocus()"
        :aria-disabled="!canStart"
        :title="canStart ? '点击开始专注' : '请先选择任务，或先重置当前会话'"
      >
        <div class="timerMain">{{ store.remainingText }}</div>
        <div class="timerSub">{{ store.stateLabel }}</div>
      </div>

      <div class="actions">
        <button class="btn start" :disabled="!canStart" @click="startFocus()">开始专注</button>
        <button class="btn" :disabled="!store.canPause" @click="store.pause()">暂停</button>
        <button class="btn" :disabled="!store.canResume" @click="store.resume()">继续</button>
        <button class="btn ghost" :disabled="!store.canReset" @click="store.reset()">重置</button>
      </div>
      <div class="error" v-if="errorText">{{ errorText }}</div>

      <div class="hint">
        专注中不允许切换任务；如需切换，请先重置当前会话。
      </div>
    </div>

    <div class="panel">
      <div class="sectionTitle">今日统计</div>
      <div class="stats">
        <div class="card">
          <div class="k">已完成番茄</div>
          <div class="v">{{ overview?.completedPomos ?? 0 }}</div>
        </div>
        <div class="card">
          <div class="k">专注时长</div>
          <div class="v">{{ (overview?.focusMinutes ?? 0) + " 分钟" }}</div>
        </div>
      </div>
      <div class="mini">
        <a class="inline" href="/stats">查看统计分析</a>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useFocusStore } from "../stores/focus";
import { api } from "../api/client";
import type { ApiResponse, Project, StatsOverview, Task } from "../api/types";

const store = useFocusStore();
const taskId = ref<number>(0);
const projects = ref<Project[]>([]);
const overview = ref<StatsOverview | null>(null);
const errorText = ref("");

const isLocked = computed(() => store.session?.state === "running" || store.session?.state === "paused");
const canStart = computed(() => Boolean(taskId.value) && !isLocked.value);

const currentTask = computed<Task | null>(() => {
  const id = Number(taskId.value);
  if (!id) return null;
  return store.tasks.find((t) => t.id === id) ?? null;
});

const projectName = computed(() => {
  const t = currentTask.value;
  if (!t) return "";
  const p = projects.value.find((p) => p.id === t.projectId);
  return p?.name ?? "";
});

watch(
  () => taskId.value,
  async (next, prev) => {
    if (!next || next === prev) return;
    if (isLocked.value) return;
    await startFocus();
  }
);

async function startFocus() {
  if (!canStart.value || !taskId.value) return;
  try {
    errorText.value = "";
    await store.selectTaskAndStart(taskId.value);
    await loadOverview();
  } catch {
    errorText.value = "开始失败：请先在任务管理中创建任务，或重置当前会话后再试。";
  }
}

async function loadProjects() {
  const resp = await api.get<ApiResponse<Project[]>>("/projects");
  projects.value = resp.data.data;
}

async function loadOverview() {
  const resp = await api.get<ApiResponse<StatsOverview>>("/stats/overview", { params: { period: "today" } });
  overview.value = resp.data.data;
}

onMounted(async () => {
  store.startTicking();
  await Promise.all([store.loadTasks(), loadProjects(), store.refreshActive(), loadOverview()]);
  if (store.selectedTaskId) taskId.value = store.selectedTaskId;
});
</script>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 16px;
}
@media (max-width: 980px) {
  .grid {
    grid-template-columns: 1fr;
  }
}

.panel {
  border: 1px solid var(--border);
  background: color-mix(in oklab, var(--bg) 85%, transparent);
  border-radius: 16px;
  padding: 16px;
  box-shadow: var(--shadow);
}
.sectionTitle {
  font-family: var(--heading);
  font-weight: 600;
  color: var(--text-h);
  margin-bottom: 12px;
}

.row {
  display: grid;
  grid-template-columns: 92px 1fr;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.label {
  font-size: 13px;
  color: var(--text);
}
.value {
  color: var(--text-h);
  font-weight: 500;
}
.select {
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: color-mix(in oklab, var(--code-bg) 70%, transparent);
  color: var(--text-h);
  outline: none;
}
.select:focus {
  border-color: color-mix(in oklab, var(--accent) 60%, var(--border));
  box-shadow: 0 0 0 4px color-mix(in oklab, var(--accent) 18%, transparent);
}

.timer {
  margin: 18px 0 14px;
  padding: 18px 14px;
  border-radius: 16px;
  border: 1px solid var(--border);
  background: linear-gradient(
    135deg,
    color-mix(in oklab, var(--accent) 14%, transparent),
    color-mix(in oklab, #6366f1 10%, transparent)
  );
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.timer.clickable {
  cursor: pointer;
  border-color: color-mix(in oklab, var(--accent) 45%, var(--border));
  box-shadow: 0 0 0 4px color-mix(in oklab, var(--accent) 12%, transparent), var(--shadow);
}
.timer.clickable:active {
  transform: translateY(1px);
}
.timerMain {
  font-family: var(--heading);
  font-size: 56px;
  letter-spacing: -1px;
  color: var(--text-h);
  line-height: 1.05;
}
.timerSub {
  color: var(--text);
  font-size: 13px;
  line-height: 1.2;
}

@media (max-width: 420px) {
  .timerMain {
    font-size: 44px;
  }
}

.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.btn {
  border: 1px solid color-mix(in oklab, var(--accent) 30%, var(--border));
  background: linear-gradient(135deg, color-mix(in oklab, var(--accent) 18%, var(--code-bg)), var(--code-bg));
  color: var(--text-h);
  padding: 10px 14px;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 600;
  font-size: 13px;
}
.btn.start {
  background: linear-gradient(135deg, color-mix(in oklab, #34d399 35%, var(--code-bg)), var(--code-bg));
  border-color: color-mix(in oklab, #34d399 40%, var(--border));
}
.btn.ghost {
  background: transparent;
}
.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.hint {
  margin-top: 12px;
  font-size: 12px;
  color: var(--text);
}
.error {
  margin-top: 10px;
  font-size: 12px;
  color: #ef4444;
}

.stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.card {
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 14px;
  background: color-mix(in oklab, var(--code-bg) 75%, transparent);
}
.k {
  font-size: 12px;
  color: var(--text);
}
.v {
  font-family: var(--heading);
  font-size: 28px;
  font-weight: 700;
  color: var(--text-h);
  margin-top: 6px;
}
.mini {
  margin-top: 12px;
}
.inline {
  color: var(--accent);
  text-decoration: none;
  font-size: 13px;
}
</style>

