<template>
  <section class="panel">
    <div class="head">
      <div class="sectionTitle">统计分析</div>
      <div class="tabs">
        <button class="tab" :class="{ active: period === 'today' }" @click="setPeriod('today')">今日</button>
        <button class="tab" :class="{ active: period === 'week' }" @click="setPeriod('week')">近7天</button>
        <button class="tab" :class="{ active: period === 'month' }" @click="setPeriod('month')">近30天</button>
      </div>
    </div>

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

    <div class="grid">
      <div class="subpanel">
        <div class="subTitle">按项目</div>
        <div class="rows">
          <div v-for="p in byProject" :key="p.projectId" class="row">
            <div class="name">{{ p.projectName }}</div>
            <div class="meta">{{ p.completedPomos }} 番茄 · {{ p.focusMinutes }} 分钟</div>
          </div>
          <div v-if="!byProject.length" class="empty">暂无数据</div>
        </div>
      </div>

      <div class="subpanel">
        <div class="subTitle">Top Tasks</div>
        <div class="rows">
          <div v-for="t in topTasks" :key="t.taskId" class="row">
            <div class="name">{{ t.taskTitle }}</div>
            <div class="meta">{{ t.completedPomos }} 番茄 · {{ t.focusMinutes }} 分钟</div>
          </div>
          <div v-if="!topTasks.length" class="empty">暂无数据</div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { api } from "../api/client";
import type { ApiResponse, StatsOverview, StatsPeriod } from "../api/types";

type ProjectStat = { projectId: number; projectName: string; completedPomos: number; focusMinutes: number };
type TaskStat = { taskId: number; taskTitle: string; completedPomos: number; focusMinutes: number };

const period = ref<StatsPeriod>("today");
const overview = ref<StatsOverview | null>(null);
const byProject = ref<ProjectStat[]>([]);
const topTasks = ref<TaskStat[]>([]);

async function loadAll() {
  const [o, p, t] = await Promise.all([
    api.get<ApiResponse<StatsOverview>>("/stats/overview", { params: { period: period.value } }),
    api.get<ApiResponse<ProjectStat[]>>("/stats/by-project", { params: { period: period.value } }),
    api.get<ApiResponse<TaskStat[]>>("/stats/top-tasks", { params: { period: period.value, limit: 5 } })
  ]);
  overview.value = o.data.data;
  byProject.value = p.data.data;
  topTasks.value = t.data.data;
}

async function setPeriod(p: StatsPeriod) {
  period.value = p;
  await loadAll();
}

onMounted(loadAll);
</script>

<style scoped>
.panel {
  border: 1px solid var(--border);
  background: color-mix(in oklab, var(--bg) 85%, transparent);
  border-radius: 16px;
  padding: 16px;
  box-shadow: var(--shadow);
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.sectionTitle {
  font-family: var(--heading);
  font-weight: 700;
  color: var(--text-h);
}
.tabs {
  display: flex;
  gap: 8px;
}
.tab {
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-h);
  padding: 8px 10px;
  border-radius: 999px;
  cursor: pointer;
  font-size: 12px;
}
.tab.active {
  border-color: color-mix(in oklab, var(--accent) 45%, var(--border));
  background: color-mix(in oklab, var(--accent) 10%, transparent);
}
.stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 14px;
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
  font-weight: 800;
  color: var(--text-h);
  margin-top: 6px;
}
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 12px;
}
@media (max-width: 980px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
.subpanel {
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 12px;
  background: transparent;
}
.subTitle {
  font-weight: 700;
  color: var(--text-h);
  margin-bottom: 10px;
}
.rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.row {
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 10px;
  background: color-mix(in oklab, var(--code-bg) 65%, transparent);
}
.name {
  color: var(--text-h);
  font-weight: 700;
}
.meta {
  color: var(--text);
  font-size: 12px;
  margin-top: 6px;
}
.empty {
  color: var(--text);
  font-size: 12px;
  padding: 10px;
}
</style>

