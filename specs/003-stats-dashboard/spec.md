# Feature Specification: 统计分析面板

**Feature Branch**: `[003-stats-dashboard]`  
**Created**: 2026-03-26  
**Status**: Draft  
**Input**: User description: "有统计面板，展示已完成番茄和专注时长等指标。"

关联文档：

- `docs/番茄钟任务管理器-PRD.md`
- `docs/概要设计.md`
- `memory/constitution.md`

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 今日统计卡片（Priority: P1）

用户在“今日专注”页面看到今日统计：已完成番茄数与专注时长（分钟）。

**Why this priority**: PRD 明确要求“今日统计”，且这是用户即时反馈的关键。

**Independent Test**: 完成 1 个 work 会话后，今日统计更新为 1 个番茄、25 分钟（或配置后的分钟数）。

**Acceptance Scenarios**:

1. **Given** 今日无 completed 的 work 会话，**When** 用户进入今日专注页面，**Then** 今日统计显示 0 个番茄、0 分钟。
2. **Given** 今日完成 2 个 work 会话，**When** 用户进入今日专注页面，**Then** 今日统计显示 2 个番茄、累计分钟数正确。

---

### User Story 2 - 统计分析页：按范围汇总（Priority: P2）

用户在“统计分析”页面选择范围（today/week/month），查看汇总指标与趋势数据。

**Why this priority**: 支撑回顾与改进，形成长期留存价值。

**Independent Test**: 人工制造不同日期的会话数据（或导入），切换范围能得到一致的汇总与按天趋势。

**Acceptance Scenarios**:

1. **Given** 存在近 7 天的 completed work 会话，**When** 用户选择 range=week，**Then** 返回按天 timeseries 且总和等于 summary 聚合值。
2. **Given** 数据跨项目分布，**When** 用户查看 summary，**Then** 能看到按项目聚合结果且总和一致。

---

### User Story 3 - 排行与分组（Priority: P3）

统计页展示 Top 任务（按专注分钟或番茄数）与按项目聚合。

**Why this priority**: 帮用户识别专注投入最多的任务/项目，增强分析价值。

**Independent Test**: 生成 3 个任务不同投入，TopN 排序正确。

**Acceptance Scenarios**:

1. **Given** 3 个任务的专注分钟分别为 60/30/10，**When** 用户查看 Top tasks，**Then** 按分钟降序输出并展示前 N 个。

---

### Edge Cases

- 未完成（running/paused/cancelled）的会话不计入 completed_pomos 与 focus_minutes。
- 当天跨 0 点：会话归属日期口径需明确（V1 默认按 `completed_at` 的本地日期归属）。
- 配置变更后：统计以会话的 `duration_sec` 快照或实际完成时长计算，需保持一致。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 系统 MUST 提供 `GET /api/stats/summary?range=...` 返回汇总指标（completed_pomos、focus_minutes）。
- **FR-002**: 系统 SHOULD 提供 `GET /api/stats/timeseries?range=...` 返回按天趋势数组。
- **FR-003**: 系统 SHOULD 返回按项目聚合（by_project）与任务 TopN（top_tasks）。
- **FR-004**: 统计计算 MUST 基于 `focus_sessions` 的 completed work 会话，且口径与 `memory/constitution.md` 一致。

### Key Entities *(include if feature involves data)*

- **FocusSession**: 统计事实来源（仅 completed + type=work）。
- **Task/Project**: 用于聚合分组与展示维度。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 完成 work 会话后 5 秒内统计 API 返回更新后的聚合值（以刷新/重新请求验证）。
- **SC-002**: summary 与 timeseries 的总和在相同 range 下保持一致（允许边界天策略差异，但需文档化）。

