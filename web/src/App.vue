<template>
  <div class="shell">
    <header class="topbar">
      <div class="brand">
        <div class="dot" />
        <div>
          <div class="title">番茄钟任务管理器</div>
          <div class="subtitle">V1 · 单机匿名</div>
        </div>
      </div>
      <nav class="nav">
        <RouterLink to="/focus" class="link" active-class="active">今日专注</RouterLink>
        <RouterLink to="/tasks" class="link" active-class="active">任务管理</RouterLink>
        <RouterLink to="/stats" class="link" active-class="active">统计分析</RouterLink>
        <RouterLink to="/settings" class="link" active-class="active">设置</RouterLink>
      </nav>
    </header>

    <main class="content">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.shell {
  min-height: 100vh;
  background: radial-gradient(1200px 600px at 20% -10%, rgba(170, 59, 255, 0.15), transparent 55%),
    radial-gradient(900px 500px at 90% 10%, rgba(99, 102, 241, 0.12), transparent 50%),
    var(--bg);
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--border);
  backdrop-filter: blur(10px);
  background: color-mix(in oklab, var(--bg) 70%, transparent);
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}
.dot {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: linear-gradient(135deg, var(--accent), #6366f1);
  box-shadow: 0 0 0 4px color-mix(in oklab, var(--accent) 18%, transparent);
}
.title {
  font-family: var(--heading);
  font-size: 14px;
  font-weight: 600;
  color: var(--text-h);
  letter-spacing: 0.2px;
}
.subtitle {
  font-size: 12px;
  color: var(--text);
}

.nav {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.link {
  font-size: 13px;
  text-decoration: none;
  color: var(--text-h);
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid transparent;
  background: color-mix(in oklab, var(--code-bg) 65%, transparent);
}
.link:hover {
  border-color: color-mix(in oklab, var(--accent) 35%, var(--border));
}
.active {
  background: color-mix(in oklab, var(--accent) 14%, var(--code-bg));
  border-color: color-mix(in oklab, var(--accent) 40%, var(--border));
}

.content {
  max-width: 1120px;
  margin: 0 auto;
  padding: 18px;
}
</style>

