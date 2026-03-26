import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { api } from "../api/client";
import type { ApiResponse, FocusSession, Task } from "../api/types";

function formatMmSs(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export const useFocusStore = defineStore("focus", () => {
  const session = ref<FocusSession | null>(null);
  const selectedTaskId = ref<number | null>(null);
  const tasks = ref<Task[]>([]);
  const nowMs = ref<number>(Date.now());
  let timer: number | null = null;

  const stateLabel = computed(() => {
    if (!session.value) return "未开始";
    if (session.value.state === "running") return "专注中";
    if (session.value.state === "paused") return "暂停中";
    if (session.value.state === "completed") return "已完成";
    if (session.value.state === "cancelled") return "已重置";
    return session.value.state;
  });

  const remainingSec = computed(() => {
    if (!session.value) return 0;
    if (session.value.state === "paused" && session.value.remainingSec != null) return Math.max(0, session.value.remainingSec);
    const endsAt = Date.parse(session.value.endsAt);
    return Math.max(0, Math.floor((endsAt - nowMs.value) / 1000));
  });

  const remainingText = computed(() => {
    const sec = remainingSec.value;
    if (!session.value) return "25:00";
    return formatMmSs(sec);
  });

  const canPause = computed(() => session.value?.state === "running");
  const canResume = computed(() => session.value?.state === "paused");
  const canReset = computed(() => session.value?.state === "running" || session.value?.state === "paused");

  function startTicking() {
    stopTicking();
    timer = window.setInterval(() => {
      nowMs.value = Date.now();
    }, 250);
  }

  function stopTicking() {
    if (timer != null) window.clearInterval(timer);
    timer = null;
  }

  async function loadTasks() {
    const resp = await api.get<ApiResponse<Task[]>>("/tasks");
    tasks.value = resp.data.data;
  }

  async function refreshActive() {
    const resp = await api.get<ApiResponse<FocusSession | null>>("/focus/active");
    session.value = resp.data.data;
    if (session.value?.taskId) selectedTaskId.value = session.value.taskId;
  }

  async function selectTaskAndStart(taskId: number) {
    selectedTaskId.value = taskId;
    const resp = await api.post<ApiResponse<FocusSession>>("/focus/start", { taskId });
    session.value = resp.data.data;
  }

  async function pause() {
    if (!session.value) return;
    const resp = await api.post<ApiResponse<FocusSession>>("/focus/pause", { sessionId: session.value.id });
    session.value = resp.data.data;
  }

  async function resume() {
    if (!session.value) return;
    const resp = await api.post<ApiResponse<FocusSession>>("/focus/resume", { sessionId: session.value.id });
    session.value = resp.data.data;
  }

  async function reset() {
    if (!session.value) return;
    const resp = await api.post<ApiResponse<FocusSession>>("/focus/reset", { sessionId: session.value.id });
    session.value = resp.data.data;
    // 重置后不再有 active，会话状态会是 cancelled
  }

  return {
    session,
    tasks,
    selectedTaskId,
    stateLabel,
    remainingSec,
    remainingText,
    canPause,
    canResume,
    canReset,
    startTicking,
    stopTicking,
    loadTasks,
    refreshActive,
    selectTaskAndStart,
    pause,
    resume,
    reset
  };
});

