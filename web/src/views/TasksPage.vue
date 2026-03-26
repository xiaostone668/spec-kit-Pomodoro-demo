<template>
  <section class="grid">
    <div class="panel">
      <div class="sectionTitle">项目</div>
      <div class="row">
        <input class="input" v-model="newProjectName" placeholder="新建项目名称" />
        <button class="btn" @click="createProject()">创建</button>
      </div>
      <div class="list">
        <button
          v-for="p in projects"
          :key="p.id"
          class="item"
          :class="{ active: p.id === selectedProjectId }"
          @click="selectedProjectId = p.id"
        >
          <div class="name">{{ p.name }}</div>
          <div class="meta">#{{ p.id }}</div>
        </button>
      </div>
    </div>

    <div class="panel">
      <div class="sectionTitle">任务</div>
      <div class="row">
        <input class="input" v-model="newTaskTitle" placeholder="新建任务标题" />
        <button class="btn" :disabled="!selectedProjectId" @click="createTask()">创建</button>
      </div>

      <div class="list">
        <div v-for="t in filteredTasks" :key="t.id" class="task">
          <div class="name">{{ t.title }}</div>
          <div class="meta">
            <span class="pill">{{ t.status }}</span>
            <span class="pill">预计 {{ t.estimatedPomos }} 番茄</span>
          </div>
          <div class="actions">
            <button class="mini" @click="setStatus(t.id, 'todo')">todo</button>
            <button class="mini" @click="setStatus(t.id, 'doing')">doing</button>
            <button class="mini" @click="setStatus(t.id, 'done')">done</button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { api } from "../api/client";
import type { ApiResponse, Project, Task, TaskStatus } from "../api/types";

const projects = ref<Project[]>([]);
const tasks = ref<Task[]>([]);
const selectedProjectId = ref<number | null>(null);

const newProjectName = ref("");
const newTaskTitle = ref("");

const filteredTasks = computed(() => {
  if (!selectedProjectId.value) return tasks.value;
  return tasks.value.filter((t) => t.projectId === selectedProjectId.value);
});

async function loadAll() {
  const [p, t] = await Promise.all([
    api.get<ApiResponse<Project[]>>("/projects"),
    api.get<ApiResponse<Task[]>>("/tasks")
  ]);
  projects.value = p.data.data;
  tasks.value = t.data.data;
  if (!selectedProjectId.value && projects.value.length) selectedProjectId.value = projects.value[0].id;
}

async function createProject() {
  const name = newProjectName.value.trim();
  if (!name) return;
  await api.post("/projects", { name });
  newProjectName.value = "";
  await loadAll();
}

async function createTask() {
  const title = newTaskTitle.value.trim();
  if (!title || !selectedProjectId.value) return;
  await api.post("/tasks", { projectId: selectedProjectId.value, title, estimatedPomos: 1 });
  newTaskTitle.value = "";
  await loadAll();
}

async function setStatus(taskId: number, status: TaskStatus) {
  await api.post(`/tasks/${taskId}/status`, { status });
  await loadAll();
}

onMounted(loadAll);
</script>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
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
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
}
.input {
  flex: 1;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: color-mix(in oklab, var(--code-bg) 70%, transparent);
  color: var(--text-h);
  outline: none;
}
.btn {
  border: 1px solid color-mix(in oklab, var(--accent) 30%, var(--border));
  background: linear-gradient(135deg, color-mix(in oklab, var(--accent) 18%, var(--code-bg)), var(--code-bg));
  color: var(--text-h);
  padding: 10px 14px;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 700;
  font-size: 13px;
}
.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.item {
  text-align: left;
  border: 1px solid var(--border);
  background: transparent;
  border-radius: 14px;
  padding: 12px;
  cursor: pointer;
}
.item.active {
  border-color: color-mix(in oklab, var(--accent) 45%, var(--border));
  background: color-mix(in oklab, var(--accent) 10%, transparent);
}
.name {
  color: var(--text-h);
  font-weight: 700;
}
.meta {
  color: var(--text);
  font-size: 12px;
  margin-top: 6px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.task {
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 12px;
  background: color-mix(in oklab, var(--code-bg) 65%, transparent);
}
.pill {
  border: 1px solid var(--border);
  padding: 2px 8px;
  border-radius: 999px;
}
.actions {
  margin-top: 10px;
  display: flex;
  gap: 8px;
}
.mini {
  padding: 6px 10px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: transparent;
  cursor: pointer;
  color: var(--text-h);
  font-size: 12px;
}
</style>

