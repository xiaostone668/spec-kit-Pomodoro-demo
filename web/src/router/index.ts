import { createRouter, createWebHistory } from "vue-router";
import FocusPage from "../views/FocusPage.vue";
import TasksPage from "../views/TasksPage.vue";
import StatsPage from "../views/StatsPage.vue";
import SettingsPage from "../views/SettingsPage.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", redirect: "/focus" },
    { path: "/focus", component: FocusPage },
    { path: "/tasks", component: TasksPage },
    { path: "/stats", component: StatsPage },
    { path: "/settings", component: SettingsPage }
  ]
});

