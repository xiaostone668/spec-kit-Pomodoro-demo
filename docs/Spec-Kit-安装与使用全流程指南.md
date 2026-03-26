# Spec Kit 安装与使用全流程指南

> 来源：[掘金 - Spec Kit 是 GitHub 官方开源的规范驱动开发（Spec-Driven Development, SDD）工具包](https://juejin.cn/post/7571662618055868442)  
> 作者：五号厂房 | 2025-11-12 | 12,877 阅读 | 8分钟

Spec Kit 是 GitHub 官方开源的规范驱动开发（Spec-Driven Development, SDD）工具包，通过「规范→计划→任务→实现」的结构化流程，将 AI 从「代码生成工具」转变为「软件开发伙伴」。以下是完整的安装与使用步骤，覆盖环境准备、安装、初始化、核心工作流及实战技巧；**第四节起**的提示词与产物路径均以本仓库 **番茄钟任务管理系统**（`specs/001-pomodoro-task-manager/`）为准，便于直接照抄到 Cursor。

---

## 一、环境准备

在安装 Spec Kit 前，需确保系统满足以下条件：

1. **版本控制**：安装 Git（用于项目版本管理）。
2. **AI 编程代理**：选择一款支持的 AI 工具（如 Claude Code、GitHub Copilot、Cursor、Gemini CLI 等）。
3. **Python**：版本 ≥ 3.11（需安装 `uv` 包管理器，用于安装 Spec Kit CLI）。
4. **操作系统**：支持 Linux、macOS（或 Windows 上的 WSL2）。

---

## 二、安装 Spec Kit

Spec Kit 的安装通过 `uv` 工具完成，分为全局安装和项目初始化两步：

### 1. 全局安装 Spec Kit CLI

打开终端，执行以下命令安装 `specify-cli`（Spec Kit 的命令行工具）：

```bash
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
```

- **验证安装**：执行 `specify --version`，若输出类似 `specify-cli @ git+https://github.com/github/spec-kit.git` 的版本信息，则安装成功。

### 2. 解决「命令未找到」问题（可选）

若安装后执行 `specify` 提示「command not found」，需将工具路径添加至系统 `PATH`：

- **macOS/Linux**：找到 `uv` 工具路径（执行 `uv tool list --verbose`），将 `bin` 目录添加至 `~/.zshrc` 或 `~/.bashrc`：

```bash
echo 'export PATH="/opt/homebrew/Cellar/uv/0.7.6/libexec/tools/specify-cli@0.1.0/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

- **Windows**：通过 WSL2 安装后，路径会自动添加至 `PATH`，无需额外配置。

---

## 三、初始化项目

Spec Kit 支持新项目和现有项目两种初始化方式：

### 1. 新项目初始化

若从零开始创建项目，执行以下命令：

```bash
specify init <PROJECT_NAME> --ai <AI_AGENT>
```

- **效果**：在当前目录生成 Spec Kit 项目结构（`.specify/`、`specs/` 等目录）。
- **示例**：`specify init my-task-app --ai claude`（创建名为 `my-task-app` 的项目，使用 Claude Code 作为 AI 代理）。

### 2. 现有项目初始化

若在已有项目中集成 Spec Kit，进入项目根目录执行：

```bash
specify init . --ai <AI_AGENT>
```

- **注意**：使用 `.` 表示在当前目录初始化，不会创建新子文件夹；建议先备份项目或使用 Git 版本控制，以防覆盖已有文件。

---

## 四、核心工作流：从「想法」到「代码」

Spec Kit 的核心流程以 **5 个斜杠命令**（constitution → specify → plan → tasks → implement）为主干；在 `**/speckit.specify` 与 `/speckit.plan` 之间**可插入 第四节 §4 的 DDD 领域建模与详细设计首轮（自然语言对话，非斜杠命令）；DDD 可选第二轮（如将「工作组织」修正为「项目任务」）可在首轮 `ddd-domain-model.md` 落盘后随时进行；详细设计第二轮（四层目录）则宜在 `**/speckit.plan` 完成之后**再执行（仍见 §4 内说明）。在正式执行 `/speckit.constitution` 之前，建议在 Cursor 中先用 **Plan 模式**做一轮需求澄清并产出概要设计（见下方「前置步骤」）。以下均以本仓库 **番茄钟任务管理系统** 为例。

### 1. 前置步骤：使用 Plan 模式——需求澄清与概要设计

- **作用**：在制定「宪法」与编写功能规格之前，与 AI 对齐业务边界；通过「你问我答」消除模糊点，并沉淀一份概要设计文档，后续 `/speckit.specify`、`/speckit.plan` 更易一次到位。
- **操作**：在 Cursor 中切换到 **Plan** 模式，将下面整段提示词作为首轮输入发给 AI（与本项目实际开场一致）：
  ```text
  @docs/番茄钟任务管理器-PRD.md 
  我要开发一款番茄钟的任务管理系统，支持添加子任务，有统计面板，WEB端和后端分离，请先澄清5~10个问题，你问我答，输出一份概要设计文档。
  ```
- **后续可接**（仍属自然语言对话，非斜杠命令）：「请先输出当前技术方案」「技术方案保存到本地」——对应本仓库已将概要方案落盘为 `**docs/技术方案-番茄钟任务系统.md`**，供下一步 `@` 引用。
- **说明**：此步骤属于 **Cursor 的 Plan 模式对话**，不是 Spec Kit 的斜杠命令；完成后再执行下方 `/speckit.constitution` 及后续命令。

### 2. 制定项目「宪法」（/speckit.constitution）

- **作用**：定义项目的最高准则（技术栈、安全隔离、测试与契约等），确保 AI 生成的所有内容符合团队规范。
- **命令**：在 Cursor / VS Code 的 AI 助手中输入 `**/speckit.constitution`**。
- **本项目可选补充提示词**（若希望在对话里显式约束 AI，可与命令同轮或紧随其后发送；本仓库也可仅发命令，由 AI 对齐已有技术方案文档）：
  ```text
  /speckit.constitution
  @docs/番茄钟任务管理器-概要设计.md
  ```
- **输出**：AI 生成或更新 `**.specify/memory/constitution.md`**（本仓库标题为「番茄钟任务管理系统（Spec-Kit Pomodoro Java）宪章」），后续步骤均需遵守。

### 3. 定义功能需求（/speckit.specify）

- **作用**：将需求转化为可测试、无歧义的功能规格（用户故事、FR、SC、关键实体等）。
- **命令与提示词（本项目推荐写法）**：
  ```text
  概要设计：@docs/番茄钟任务管理器-概要设计.md 
  PRD文档：@docs/番茄钟任务管理器-PRD.md
  界面原型：@prototype/index.html
  /speckit.specify
  ```
  即：用 **`@docs/技术方案-番茄钟任务系统.md`** 作为功能描述，避免在长聊天里重复粘贴方案全文。
- **输出**：AI 在 `**specs/001-pomodoro-task-manager/spec.md`** 生成功能规范，典型内容包括（与当前规格一致的方向）：
  - **成功标准（SC）**：例如「新用户可在合理时间内完成注册并进入主流程」「完成一段计时后可在列表或详情中看到与之关联的专注记录」等可验收表述。
  - **功能需求（FR）**：例如多用户注册登录与隔离、**项目→任务→子任务** 三层结构、可配置番茄钟参数、专注记录写入规则、按日/周与按任务的统计、**个人统计时区（FR-016）** 等。
  - **用户故事**：例如 P1 注册登录与数据隔离、P2 三层任务管理、P3 可配置番茄与专注记录、P4 统计视图（可独立验收）。

### 4. （可选）DDD 领域建模与详细设计——在 `/speckit.plan` 之前（首轮）

在 `**/speckit.specify`** 已完成（特性目录下已有 `**spec.md`**）之后、执行 `**/speckit.plan`** 之前，可在 Cursor 中用 自然语言对话（非 Spec Kit 斜杠命令）补充 `**ddd-domain-model.md**` 与 `**detailed-design.md`（首轮）**，使后续 `**/speckit.plan`** 与 `**/speckit.tasks**` 更贴近 **领域边界** 与 **分层实现**。**做法一** 与 **做法二** 可按需任选其一或依次执行。

- **目录说明**：此时尚未运行 `**/speckit.plan`**，`**plan.md`、`data-model.md`、`contracts/openapi.yaml`** 可能尚不存在；产物仍落在 `**specs/001-pomodoro-task-manager/**`（与随后生成的 `**plan.md` 同一路径**）。提示词里「与 plan.md 同目录」意指该特性目录。
- `**/speckit.plan` 之后（推荐）**：用 Cursor 对话对照 `**plan.md`、data-model、OpenAPI** 修订 `**detailed-design.md`**，使设计与契约一致。
- **做法一第二轮（DDD 概念修正）**：在首轮 `**ddd-domain-model.md`** 已存在后即可执行，见「做法一」下 **「工作组织」→「项目任务」** 提示词；与 plan 无强制先后。
- **做法二第二轮**：宜在 `**/speckit.plan` 完成**（已有契约与计划）之后再执行，见下方「第二轮」**时机**说明。

#### 做法一：DDD 领域建模

- **作用**：沉淀后端 **DDD** 视角的实体、值对象、聚合根、领域服务、领域事件与限界上下文；**首轮**以 `**spec.md`**（及宪章、技术方案文档等）为主对齐；`**/speckit.plan` 完成后**可再对照 `**data-model`、`openapi`** 增补修订。
- **输出路径**：`**specs/001-pomodoro-task-manager/ddd-domain-model.md`**（若提示词未写扩展名，保存时请使用 `**.md`**）。

**提示词指令**（整段复制到 Cursor Chat 发送即可）：

```text
参考资料：@specs/001-pomodoro-task-manager/spec.md
请设计并输出一份符合领域驱动设计(DDD)规范的后端系统领域模型文档。
该文档应包含完整的领域实体(Entity)、值对象(Value Object)、聚合根(Aggregate Root)、领域服务(Domain Service)、领域事件(Domain Event)以及限界上下文(Bounded Context)的定义与关系。
文档需采用清晰的层次结构，包含必要的类图或关系图说明，并提供每个领域对象的属性、方法及业务规则描述。
请将最终生成的领域模型文档保存至与spec.md文件相同的目录下，文件命名为"ddd-domain-model.md"，确保文档格式规范、内容专业且符合DDD设计原则。
```

**第二轮对话（可选）：修正领域概念——「工作组织」→「项目任务」**

- **时机**：首轮 `**ddd-domain-model.md`** 已落盘后即可发起；**不必**等待 `**/speckit.plan`**。若 plan 已产出且 `**data-model.md`**、`**contracts/openapi.yaml**` 等使用了旧称，可要求 AI 在同一轮或后续对话中对照修订，避免文档间用语分裂。
- **作用**：将首轮文档中限界上下文及相关表述里的 **工作组织** 统一为业务用语 **项目任务**（含章节标题、对照表、Mermaid/类图节点标签、跨上下文协作段落等），**不改变** 项目→任务→子任务 的层级与业务规则，仅消除命名歧义。
- **输出**：仍写入 `**specs/001-pomodoro-task-manager/ddd-domain-model.md`**（覆盖更新，保持 DDD 结构与要素完整）。

**提示词指令**（第二轮，整段复制到 Cursor Chat 发送即可）：

```text
@specs/001-pomodoro-task-manager/ddd-domain-model.md

修正限界上下文概念，在原文上修订，保持 DDD 结构与要素完整：
1、「身份与访问」统一改为「权限中心」
2、「工作组织」统一改为「项目任务」
```

#### 做法二：系统详细设计（首轮）

- **作用**：在 `**spec.md`**（及可选 `**ddd-domain-model.md`**）基础上，撰写 类/接口、目录、分层、技术选型 等详细设计**初稿**；`**/speckit.plan` 产出后**建议再修订 `**detailed-design.md`**，使之与 `**plan.md`、`contracts/openapi.yaml**` 一致。
- **输出路径**：`**specs/001-pomodoro-task-manager/detailed-design.md`**（本仓库已采用该命名；若 AI 未自动落盘，可要求其写入该路径）。

**提示词指令**（首轮，整段复制到 Cursor Chat 发送即可）：

```text
参考资料：@specs/001-pomodoro-task-manager 
请协助编写一份全面的软件系统详细设计文档，文档应包含以下核心内容：
1. 类的接口定义：详细描述系统中所有核心类的公共方法、属性、参数类型、返回值类型及各接口的功能说明
2. 目录划分：提供清晰的项目目录结构设计，包括源代码目录、测试目录、配置目录、资源目录等，并说明各目录的用途和文件组织规范
3. 分层架构：详细阐述系统的分层设计，包括表示层、业务逻辑层、数据访问层等各层的职责划分、交互方式及边界定义
4. 技术选型：列出项目所采用的主要技术栈，包括编程语言、框架、数据库、中间件、开发工具等，并说明选型理由及版本信息

文档应符合软件工程最佳实践，具备可维护性和可扩展性，内容需专业、准确、详尽，能够指导后续的开发实现工作。

请输出到与spec.md文件同目录下，文件命名为"detailed-design.md"。
```

**第二轮对话（可选）：调整详细设计——按业务上下文与四层目录组织后端**

- **时机**：首轮 `**detailed-design.md`** 已存在，且建议在 `**/speckit.plan` 已完成**（目录内已有 `**plan.md`、`contracts/openapi.yaml`** 等）之后，再将 **后端工程** 的目录方案明确为：**按业务上下文（限界上下文/功能模块）划分**，且每个上下文内具备 `**api` / `application` / `domain` / `infrastructure`** 四套子目录时再发起本轮。
- **作用**：在 `**detailed-design.md`** 中修订或增补「后端目录与分层」章节：固化目录树、各层职责、依赖方向（依赖倒置）、示例图与协作约定；可与 `**ddd-domain-model.md`** 中的上下文划分及 **OpenAPI** 对齐，为 `**/speckit.tasks`** 或实际重构提供单一事实来源。
- **输出**：仍写入 `**specs/001-pomodoro-task-manager/detailed-design.md`**（在原文件上更新，或增加独立的「目录结构修订」大节）；若后续动代码，须满足提示词中的 **不破坏现有行为** 与 **测试通过** 要求。

**提示词指令**（第二轮，整段复制到 Cursor Chat 发送即可）：

```text
@specs/001-pomodoro-task-manager/detailed-design.md 
对后端项目进行目录结构的分层调整，按照不同的业务上下文进行组织，并明确划分为api、application、domain和infrastructure四个核心层级。具体要求如下：

1. 按照业务领域或功能模块划分不同的上下文，每个上下文应包含完整的api、application、domain和infrastructure子目录结构
2. 各层级职责明确：
   - api层：负责定义接口契约、请求/响应模型和控制器实现
   - application层：包含应用服务、用例实现和事务管理
   - domain层：包含领域模型、领域服务、值对象和领域事件
   - infrastructure层：处理外部依赖、数据持久化和跨横切关注点
3. 确保各层级之间的依赖关系遵循依赖倒置原则，上层模块不依赖于下层模块的具体实现
4. 调整后的目录结构应便于代码导航、功能定位和团队协作开发
5. 提供完整的目录结构示例图，并说明各目录的具体职责和使用规范
6. 确保调整过程中不破坏现有功能，完成后需通过所有单元测试和集成测试
```

- **说明**：完成 **本节（可选）** 与 **第五节 `/speckit.plan`** 后，按需执行 **第二轮** 修订 `**detailed-design.md`**，再运行 `**/speckit.tasks`**；可在 `**/speckit.tasks**` 同轮附加 `**@specs/001-pomodoro-task-manager/ddd-domain-model.md**`、`**@specs/001-pomodoro-task-manager/detailed-design.md**`，使任务列表与领域模型、**修订后的**详细设计（含按上下文的四层目录）一致。

### 5. 生成技术方案（/speckit.plan）

- **作用**：基于 `**spec.md`**（及可选 §4 产出的设计文档）生成实现计划、数据模型、API 契约与本地运行说明。
- **命令**：输入 `**/speckit.plan`**。若需在对话中强调技术栈，可同轮附带提示词，例如：
  ```text
  /speckit.plan 「可附带一些技术要求」
  ```
- **输出**：AI 在 `**specs/001-pomodoro-task-manager/`** 下生成或更新，例如：
  - **quickstart.md**：PostgreSQL、后端构建与启动、前端 `npm install` / `npm run dev` 等（以文件为准）。
  - **data-model.md**：用户、项目、任务、子任务、番茄设置、专注记录等实体及关系（以文件为准）。
  - **contracts/openapi.yaml**：REST API 契约（以文件为准）。
  - **plan.md**：阶段划分、Constitution Check、与宪章一致的技术决策。
- **与 §4 的衔接（可选）**：若已生成 `**ddd-domain-model.md`** 或 `**detailed-design.md`（首轮）**，可用自然语言对话要求 AI 对照 `**plan.md`**、`**data-model.md**`、`**contracts/openapi.yaml**` 修订上述设计文档，然后再执行 §4 **第二轮**（四层目录）提示词。

### 6. 分解任务列表（/speckit.tasks）

- **作用**：将计划拆成可执行、带依赖顺序的任务列表（若已做 **§4**，任务应能引用 `**ddd-domain-model.md`**、`**detailed-design.md`**）。
- **命令**：输入 `**/speckit.tasks`**（例如：任务需要体现不同的角色分工，前端一个人负责，后端一个人负责）。
- **输出**：AI 生成 `**specs/001-pomodoro-task-manager/tasks.md`**，阶段示例（便于你对照风格，非固定条文）：
  - **阶段 1**：初始化 Spring Boot 与 Flyway、JPA 实体与基础安全配置；初始化 Vite/React 工程与路由、Query 客户端。
  - **阶段 2**：项目/任务/子任务 CRUD API 与多用户隔离；前端树或列表编辑与「非空禁止删除」等规则对齐。
  - **阶段 3**：番茄设置、计时前端状态流、专注记录 API（仅完整结束片段写入，对齐 spec 澄清）；统计查询与时区边界（IANA `statsTimezone`）。

### 7. 执行任务生成代码（/speckit.implement）

- **作用**：按 `tasks.md` 逐项实现并更新进度。
- **命令**：输入 `**/speckit.implement`**（如果任务拆分成前后端，可以按照下面的指令分别生成前后端代码）。

**生成【后端】提示词指令**：

```text
/speckit.implement  生成后端代码
```

**生成【前端】提示词指令**：

```text
/speckit.implement  
生成前端代码，界面原型请参考下面的页面@prototype/index.html 
```

- **实战体验（本仓库布局）**：
  - 每完成一项，在 `**tasks.md`** 中勾选对应任务。
  - 代码主要落在 `**backend/src/`**（Spring Boot）与 `**frontend/src/`**（React），而非单页 `src/components` + IndexedDB 示例结构。
  - 审查时对照 `**spec.md**`、`**contracts/openapi.yaml**` 与 `**.specify/memory/constitution.md**`，确认隔离、契约与专注记录语义一致。

---

## 五、质量保障：避免「代码与需求脱节」

Spec Kit 提供 3 个辅助命令，确保代码质量与需求一致性：

### 1. /speckit.clarify：消除需求模糊点

- **作用**：AI 主动识别规范中的模糊点，通过选择题让你澄清并写回 `spec.md`。
- **本项目相关示例**：计时中断后是否写入专注记录、注册登录主标识（邮箱唯一等）、登录/注册错误提示是否区分原因、统计「完成率」是否计入子任务、日/周统计按设备时区还是用户固定时区——你可像本仓库一样逐轮回复 `**A` / `B`** 或 `recommended`，结论进入 `**## Clarifications`**。

### 2. /speckit.analyze：检查一致性与完整性

- **作用**：分析 `spec.md`、`plan.md`、`tasks.md` 等是否相互覆盖、有无遗漏或矛盾。
- **本项目相关示例**：OpenAPI 中日期范围 `from`/`to` 是否与 **FR-016（统计时区）** 一致；专注记录是否仅在「完整结束片段」时落库，与 **Clarifications** 及 **POST /focus-sessions** 语义是否一致；数据模型是否包含 `stats_timezone`（或等价字段）以支撑统计边界。

### 3. /speckit.checklist：生成需求满足检查清单

- **作用**：基于规范生成检查项，辅助人工验收。
- **本项目相关示例**：是否覆盖「项目→任务→子任务」层级约束与「非空禁止删除」；邮箱注册唯一、登录错误提示策略是否与 spec 一致；统计页在修改个人时区后展示是否与 **FR-016** 可对照解释。

---

## 六、实战技巧：提升开发效率

1. **先用 Plan 再写宪章**：在 `/speckit.constitution` 之前用 Plan 模式做完需求澄清与概要设计，宪章与规格更容易一次写准。
2. **优先使用「宪章」约束 AI**：在宪章中固定 **Java/Spring Boot + React SPA、多用户隔离、REST/JSON 与契约一致、YAGNI** 等原则（见 `.specify/memory/constitution.md`），避免实现阶段偏离技术方案。
3. **迭代优化规范**：若实现偏离需求，优先改 `**spec.md`**（例如补充「专注记录是否支持备注」或调整统计口径），再（可选）重做 第四节 §4 的 `**ddd-domain-model.md`** / `**detailed-design.md` 首轮**，然后 `**/speckit.plan`**；若仅需调后端目录表述，可对 `**detailed-design.md`** 使用 做法二第二轮提示词；最后 `**/speckit.tasks**`、`**/speckit.implement**`。
4. **开启「yolo 模式」**：在 `/speckit.implement` 时选择「yolo 模式」（全程托管），让 AI 自动执行所有任务，开发者只需在最后审查代码，进入「心流」状态。
5. **利用「压缩视图」**：对于老项目，先让 AI 文档化现有代码库（如「分析 `src/` 目录结构、识别核心模块」），生成「压缩视图」（`.specify/specs/000-existing-system/research.md`），后续开发均参考该视图，避免「代码与需求脱节」。

---

## 七、常见问题解决

1. **安装后「specify」命令未找到**：参考「二、安装 Spec Kit」中的「解决『命令未找到』问题」步骤，将工具路径添加至 `PATH`。
2. **AI 生成的代码不符合规范**：检查规范是否明确（如「是否遗漏了测试覆盖率要求」），若规范模糊，使用 `/speckit.clarify` 澄清。
3. **需求变更后如何更新**：修改 `**spec.md`**（如「统计页增加按项目筛选」或「番茄设置增加每日目标个数」），然后依次（可选）第四节 §4 更新 `**ddd-domain-model.md`** / `**detailed-design.md` 首轮** → `**/speckit.plan`** →（可选）对照契约修订设计文档或执行 **做法二第二轮** → `**/speckit.tasks`** → `**/speckit.implement`**，并核对 `**contracts/openapi.yaml`** 是否需要版本或迁移说明（宪章要求契约与实现一致）。

---

## 总结

Spec Kit 的核心价值在于将「需求」转化为「可执行的规范」，让 AI 从「代码生成工具」转变为「软件开发伙伴」。通过「规范→（可选）DDD/详细设计首轮→（可选）DDD 概念修正第二轮→计划→（可选）详细设计第二轮→任务→实现」的流程，开发者无需再纠结「如何写代码」，只需聚焦「做什么」（业务目标），AI 会自动完成「如何做」（技术实现）。无论是新项目还是老项目，Spec Kit 都能大幅提升开发效率，降低「代码与需求脱节」的风险。