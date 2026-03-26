# Feature Specification: 任务管理（项目/任务/子任务）

**Feature Branch**: `[002-task-management]`  
**Created**: 2026-03-26  
**Status**: Draft  
**Input**: User description: "支持新建项目；任务管理支持添加子任务（默认 1 层）。"

关联文档：

- `docs/番茄钟任务管理器-PRD.md`
- `docs/概要设计.md`
- `memory/constitution.md`

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 创建项目并在项目下创建任务（Priority: P1）

用户能创建一个项目，并在项目下创建任务，为“今日专注”的任务选择提供数据源。

**Why this priority**: 没有项目/任务就无法开始专注，是全产品的基础数据能力。

**Independent Test**: 在任务管理页面创建项目与任务；刷新后仍能看到；今日专注下拉能选到任务。

**Acceptance Scenarios**:

1. **Given** 系统为空，**When** 用户创建项目“abc”，**Then** 项目列表出现“abc”且可被选择。
2. **Given** 项目“abc”存在，**When** 用户创建任务“写 PRD”，**Then** 任务出现在该项目下并可在今日专注中被选择。

---

### User Story 2 - 为任务添加子任务并勾选完成（Priority: P2）

用户能为任务新增子任务（1 层），并标记子任务完成；父任务默认手动完成。

**Why this priority**: 子任务拆解是用户明确提出的核心需求，可提升任务可执行性。

**Independent Test**: 创建任务后添加 2 个子任务，逐个标记 done，页面状态正确且刷新后保持。

**Acceptance Scenarios**:

1. **Given** 任务存在，**When** 用户添加子任务“查资料”，**Then** 子任务出现在任务详情中且状态为 todo。
2. **Given** 子任务状态为 todo，**When** 用户勾选完成，**Then** 子任务状态变为 done 并持久化。

---

### User Story 3 - 任务状态流转（Priority: P2）

用户可以将任务从待办改为进行中、完成；完成任务后仍可在历史列表查看（V1 不强制隐藏）。

**Why this priority**: 任务状态是统计与筛选的基础；也是管理体验的核心。

**Independent Test**: 创建任务后切换状态并刷新验证。

**Acceptance Scenarios**:

1. **Given** 任务状态为 todo，**When** 用户标记为 doing，**Then** 列表显示为进行中状态。
2. **Given** 任务状态为 doing，**When** 用户标记为 done，**Then** 列表显示为已完成状态。

---

### Edge Cases

- 删除项目时若存在任务：V1 推荐限制直接删除，改为“归档”或软删；行为需一致且可预期。
- 任务标题为空/过长：需要校验（最小 1 字符，最大长度在实现计划中定标）。
- 子任务仅 1 层：不支持 subtasks 的 subtasks（后端校验防止错误关联）。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 系统 MUST 支持项目 CRUD（至少创建/列表/编辑/归档）。
- **FR-002**: 系统 MUST 支持任务 CRUD，且任务 MUST 归属一个项目。
- **FR-003**: 系统 MUST 支持子任务 CRUD，且子任务 MUST 归属一个任务（仅 1 层）。
- **FR-004**: 系统 MUST 支持任务与子任务状态字段并可更新（task: todo/doing/done；subtask: todo/done）。
- **FR-005**: 系统 MUST 为“今日专注”提供任务列表数据源（可按项目分组返回）。

### Key Entities *(include if feature involves data)*

- **Project**: 任务的容器；关键属性 `name/status`。
- **Task**: 可被绑定到专注会话；关键属性 `project_id/title/status/estimate_pomos`。
- **Subtask**: 任务拆解；关键属性 `task_id/title/status`。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 用户能在 1 分钟内从空数据创建“1 项目 + 1 任务 + 2 子任务”并在刷新后保持。
- **SC-002**: 今日专注的任务选择器能稳定展示来自任务管理的任务（无重复/无丢失）。

