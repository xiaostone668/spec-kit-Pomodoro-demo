# Feature Specification: 设置（番茄规则/提醒）与数据导入导出

**Feature Branch**: `[004-settings-data]`  
**Created**: 2026-03-26  
**Status**: Draft  
**Input**: User description: "提供设置页（番茄钟规则、提醒），并支持数据导入导出（单机匿名）。"

关联文档：

- `docs/概要设计.md`
- `memory/constitution.md`

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 修改番茄时长规则并生效（Priority: P1）

用户在设置页调整工作/短休/长休/长休间隔参数，后续新开始的会话使用新规则。

**Why this priority**: 番茄钟规则是强个性化项；同时后端需持久化 settings 以支持一致行为。

**Independent Test**: 将 work 从 25 改为 15，开始新会话，`duration_sec` 与 `ends_at` 反映新配置；旧会话不回溯修改。

**Acceptance Scenarios**:

1. **Given** 默认 work=25，**When** 用户将 work=15 并保存，**Then** `GET /api/settings` 返回新值且重新进入页面仍保持。
2. **Given** 已存在历史会话，**When** 用户改设置，**Then** 历史会话统计不被重写（统计以会话快照为准）。

---

### User Story 2 - 提醒开关（Priority: P2）

用户可开关网页声音提醒；可选启用桌面通知（需要浏览器授权）。

**Why this priority**: 结束提醒影响可用性；桌面通知是增强项。

**Independent Test**: 关闭声音后，倒计时结束不播放；开启桌面通知后结束触发通知（在支持环境）。

**Acceptance Scenarios**:

1. **Given** sound_enabled=false，**When** 会话完成，**Then** 不播放声音提醒。
2. **Given** desktop_notify_enabled=true 且用户已授权，**When** 会话完成，**Then** 弹出桌面通知。

---

### User Story 3 - 导出与导入数据（Priority: P2）

用户可导出 JSON 备份，并可导入 JSON 恢复数据（V1 默认覆盖）。

**Why this priority**: 单机匿名下导入导出是数据迁移/备份的关键能力。

**Independent Test**: 导出文件后清空数据库并导入，项目/任务/会话/设置恢复一致。

**Acceptance Scenarios**:

1. **Given** 存在若干项目/任务/会话/设置，**When** 用户导出，**Then** 下载到 JSON 且包含所有实体。
2. **Given** 当前数据库有数据，**When** 用户导入 JSON，**Then** 数据被覆盖为导入内容且应用可正常运行。

---

### Edge Cases

- 导入文件结构不合法：应返回可读错误并拒绝写入。
- 导入版本变更：V1 可加 `schema_version` 字段，未来做兼容迁移。
- 设置值边界：work/short/long 最小/最大值需校验（例如 1–180 分钟）。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 系统 MUST 提供 settings 的读取与更新接口（`GET/PATCH /api/settings`）。
- **FR-002**: 系统 MUST 校验 settings 参数范围与类型，并持久化到 SQLite。
- **FR-003**: 系统 MUST 提供 `GET /api/export` 返回 JSON（包含 projects/tasks/subtasks/focus_sessions/settings）。
- **FR-004**: 系统 MUST 提供 `POST /api/import` 导入 JSON；V1 默认覆盖并重建（需在实现计划中明确事务策略）。
- **FR-005**: 新开始的 focus_session MUST 读取当时 settings 并写入会话 `duration_sec` 快照。

### Key Entities *(include if feature involves data)*

- **Settings**: 番茄规则与提醒开关。
- **ExportBundle**: 导出/导入的 JSON 包（含 schema_version 与实体数组）。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 修改 settings 后，下一次 start 的会话 `duration_sec` 与 `ends_at` 反映新配置。
- **SC-002**: 导出→导入后，关键数据（项目数、任务数、已完成番茄数）保持一致。

