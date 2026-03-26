# Constitution (Project Memory)

本文件用于“项目记忆”：约束后续所有实现与讨论的默认前提与决策口径。

## 产品与范围（V1）

- 单机匿名使用，不做注册/登录/鉴权/多用户。
- Web 端与后端分离：前端 Vue3 SPA；后端 Node + Express；数据库 SQLite。
- 核心模块：今日专注、任务管理（项目/任务/子任务）、统计分析、设置。

## 关键业务口径（V1 默认）

- 项目：支持创建/编辑/归档/删除（优先软删或归档）。
- 任务：必须归属项目；支持预计番茄数；状态 todo/doing/done。
- 子任务：仅 1 层（task → subtasks）。
- 父任务完成：手动为主；子任务全完成可提示一键完成（不强制自动完成）。

## 番茄钟规则（可配置，默认值）

- work=25min，short_break=5min，long_break=15min
- long_break_every=4（每完成 4 个 work 进入长休）
- 专注中不允许切换任务；切换需先结束/重置当前会话。

## 倒计时与持久化（刷新恢复）

- 目标是“倒计时显示恢复”，不要求后端实时 tick。
- 后端会话落库保存 started_at、ends_at、state。
- 前端倒计时显示以 ends_at-now 推算；刷新后通过 /api/focus/active 恢复。

## 统计口径（默认）

- completed_pomos：已完成的 work 会话数量。
- focus_minutes：已完成的 work 会话累计分钟（以 duration 快照或 completed_at-started_at 推算，保持一致）。
- 支持按 today/week/month 聚合；可输出按项目聚合与任务 TopN。

## 工程与交付约束

- 文档更新优先写入 docs/，设计与口径以文档为准。
- 不引入不必要的复杂度：V1 优先可运行、可扩展、可维护。
- API 风格：REST + JSON；命名清晰；失败返回结构化错误。

