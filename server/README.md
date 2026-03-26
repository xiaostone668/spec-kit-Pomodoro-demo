# Pomodoro Server (V1)

这是番茄钟任务管理器的后端服务（Node.js + Express + TypeScript）。

当前版本采用 **JSON 文件持久化**（`server/data/pomodoro.json`），无需本地安装 SQLite/Python/node-gyp。

## 1. 快速启动

```bash
cd server
npm install
npm run dev
```

默认监听地址：

- `http://localhost:3000`

健康检查：

- `GET /api/health`

## 2. 目录说明

- `src/app.ts`: 服务入口，挂载所有路由
- `src/db/client.ts`: JSON 持久化数据层
- `src/routes/*.ts`: 各业务域 API（focus/projects/tasks/stats/settings）
- `data/pomodoro.json`: 本地数据文件（自动创建）

## 3. 主要 API

- Focus: `/api/focus/*`
- Projects: `/api/projects*`
- Tasks: `/api/tasks*`
- Subtasks: `/api/subtasks*`
- Stats: `/api/stats/*`
- Settings: `/api/settings`

统一返回格式：

- 成功：`{ "data": ... }`
- 失败：`{ "error": { "code": "...", "message": "...", "details": {} } }`

## 4. curl 联调示例（PowerShell）

> 说明：以下示例以 PowerShell 为主，先创建项目和任务，再启动并完成一次番茄，最后查询统计。

### 4.1 创建项目

```powershell
$projectResp = Invoke-RestMethod -Method POST `
  -Uri "http://localhost:3000/api/projects" `
  -ContentType "application/json" `
  -Body '{"name":"学习项目"}'

$projectId = $projectResp.data.id
$projectResp
```

### 4.2 创建任务

```powershell
$taskResp = Invoke-RestMethod -Method POST `
  -Uri "http://localhost:3000/api/tasks" `
  -ContentType "application/json" `
  -Body (@{
    projectId = $projectId
    title = "完成DDD后端骨架"
    estimatedPomos = 2
  } | ConvertTo-Json)

$taskId = $taskResp.data.id
$taskResp
```

### 4.3 开始专注

```powershell
$startResp = Invoke-RestMethod -Method POST `
  -Uri "http://localhost:3000/api/focus/start" `
  -ContentType "application/json" `
  -Body (@{ taskId = $taskId } | ConvertTo-Json)

$sessionId = $startResp.data.id
$startResp
```

### 4.4 查看当前 active 会话

```powershell
Invoke-RestMethod -Method GET `
  -Uri "http://localhost:3000/api/focus/active"
```

### 4.5 直接完成会话（联调用）

```powershell
Invoke-RestMethod -Method POST `
  -Uri "http://localhost:3000/api/focus/complete" `
  -ContentType "application/json" `
  -Body (@{ sessionId = $sessionId } | ConvertTo-Json)
```

### 4.6 查询今日统计

```powershell
Invoke-RestMethod -Method GET `
  -Uri "http://localhost:3000/api/stats/overview?period=today"
```

## 5. 常见问题

- **Q: 为什么启动后没有数据库文件？**  
  A: 当前版本使用 JSON 文件，首次写入后会生成 `data/pomodoro.json`。

- **Q: 如何清空数据？**  
  A: 停止服务后删除 `server/data/pomodoro.json`，重启会按默认结构重建。

- **Q: 前端刷新倒计时如何恢复？**  
  A: 前端调用 `GET /api/focus/active`，使用 `endsAt - now` 计算剩余时间。
