# AGENTS.md - time_value 项目契约

**项目名称**：time_value（非遗文化传承 AI 采集生成平台）  
**定位**：手艺人、艺术家、非遗传承人的人生故事采集与生成平台  
**技术栈**：uni-app（前端）+ Node.js + Express（后端）+ PostgreSQL（数据库）  
**部署**：Docker（本地开发）→ 腾讯云/阿里云（生产）

---

## 核心编码原则（Karpathy 规范）

### 1. Think Before Coding
- 明确说出假设。如果不确定，就问。
- 如果有多种解释，列出来 — 不要默认选择。
- 如果有更简单的方案，说出来。

### 2. Simplicity First
- 不添加未要求的功能。
- 不为单次使用的代码创建抽象。
- 如果写了 200 行代码但可以用 50 行，重写它。

### 3. Surgical Changes
- 只改必要的。只清理自己的烂摊子。
- 不要"改进"相邻代码、注释或格式。
- 不要重构没坏的东西。

### 4. Goal-Driven Execution
- 定义成功标准。循环直到验证。
- 每一行改动都应该直接追溯到用户的需求。

---

## 工程纪律（Anti-Laziness Rules）

### 后端优先原则（最高优先级）
**铁律：严禁在后端完成前修改前端代码**

执行顺序：
1. 后端：数据模型 → 数据库迁移 → API 路由 → 后端验证
2. 前端：UI 组件 → 页面实现 → 前端集成
3. 联调：端到端测试 → 性能测试

### 文档优先级
在开始任何实施工作前，按以下顺序读取：
1. IMPLEMENTATION_PLAN.md（如果存在）
2. AGENTS.md（本文档）
3. PRD.md（产品需求文档）

### 禁止事项
- ❌ 在后端完成前修改前端
- ❌ 跳过任务顺序
- ❌ 自作主张建议"先做 X 再做 Y"
- ❌ 引入重型第三方库（moment.js, lodash, antd 等）
- ❌ 全表扫描（必须使用索引）
- ❌ 先 SELECT 后 UPDATE（必须使用原子操作）

---

## 技术约束

### 数据库
- 所有时间戳使用 UTC
- 防 N+1 查询：使用冗余字段
- 原子事务：所有关键操作必须使用事务

### 前端（uni-app）
- 核心内容字号不低于 18px
- 触控区域 ≥48px×48px
- LocalStorage 自动保存草稿
- 防误触退回：未保存内容时拦截

### 后端（Node.js）
- 使用 TypeScript
- 所有 API 必须有错误处理
- 测试覆盖率 >80%

---

## 代码规范

- **ESLint**：代码检查
- **Prettier**：代码格式化
- **TypeScript**：类型检查
- **Conventional Commits**：feat:、fix:、docs:、refactor: 等

---

## 快速参考

| 文件 | 用途 |
|---|---|
| AGENTS.md | 项目契约（本文档） |
| PRD.md | 产品需求文档 |
| IMPLEMENTATION_PLAN.md | 分阶段实施计划 |
| docs/ | 详细设计文档 |
