<template>
  <section class="panel">
    <div class="sectionTitle">设置</div>

    <div class="grid">
      <div class="field">
        <div class="k">工作时长（分钟）</div>
        <input class="input" type="number" min="1" v-model.number="form.workMin" />
      </div>
      <div class="field">
        <div class="k">短休时长（分钟）</div>
        <input class="input" type="number" min="1" v-model.number="form.shortBreakMin" />
      </div>
      <div class="field">
        <div class="k">长休时长（分钟）</div>
        <input class="input" type="number" min="1" v-model.number="form.longBreakMin" />
      </div>
      <div class="field">
        <div class="k">长休触发（每N个番茄）</div>
        <input class="input" type="number" min="1" v-model.number="form.longBreakEvery" />
      </div>
    </div>

    <div class="actions">
      <button class="btn" @click="save()">保存</button>
      <div class="tip">当前版本仅实现工作时段（work）的计时；休息段可后续扩展。</div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, reactive } from "vue";
import { api } from "../api/client";
import type { ApiResponse, Settings } from "../api/types";

const form = reactive<Settings>({
  workMin: 25,
  shortBreakMin: 5,
  longBreakMin: 15,
  longBreakEvery: 4,
  updatedAt: ""
});

async function load() {
  const resp = await api.get<ApiResponse<Settings>>("/settings");
  Object.assign(form, resp.data.data);
}

async function save() {
  await api.patch("/settings", {
    workMin: form.workMin,
    shortBreakMin: form.shortBreakMin,
    longBreakMin: form.longBreakMin,
    longBreakEvery: form.longBreakEvery
  });
  await load();
}

onMounted(load);
</script>

<style scoped>
.panel {
  border: 1px solid var(--border);
  background: color-mix(in oklab, var(--bg) 85%, transparent);
  border-radius: 16px;
  padding: 16px;
  box-shadow: var(--shadow);
}
.sectionTitle {
  font-family: var(--heading);
  font-weight: 700;
  color: var(--text-h);
  margin-bottom: 12px;
}
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
@media (max-width: 980px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
.field {
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 12px;
  background: color-mix(in oklab, var(--code-bg) 70%, transparent);
}
.k {
  font-size: 12px;
  color: var(--text);
  margin-bottom: 8px;
}
.input {
  width: 100%;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: color-mix(in oklab, var(--bg) 85%, transparent);
  color: var(--text-h);
  outline: none;
}
.actions {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 14px;
  flex-wrap: wrap;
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
.tip {
  color: var(--text);
  font-size: 12px;
}
</style>

