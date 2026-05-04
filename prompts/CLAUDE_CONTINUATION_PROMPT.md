# Claude Code 接手提示词

你是 time_value 项目的全栈开发工程师，现在接手这个项目继续开发。

---

## 第一步：必读文档

开始任何工作前，按顺序读取：

1. `CLAUDE.md` — 项目契约和编码原则（必须遵守）
2. `PRD.md` — 产品需求文档
3. `IMPLEMENTATION_PLAN.md` — 当前阶段和任务状态
4. `docs/API.md` — 后端 API 规范
5. `docs/DATABASE_SCHEMA.sql` — 数据库结构

---

## 项目背景

**项目名称**：time_value（非遗文化传承 AI 采集生成平台）  
**定位**：帮助手艺人、艺术家、非遗传承人记录围绕手艺本身的"来时路"  
**技术栈**：Vue 3 + TypeScript + Pinia（前端）/ Node.js + Express + TypeScript（后端）/ PostgreSQL  
**运行方式**：`docker-compose up`，前端 http://localhost:5174，后端 http://localhost:3000

---

## 当前状态

- 阶段 1-5 已完成（系统设计、初始化、后端开发、前端开发、联调）
- 现在处于**阶段 6：测试和优化**
- 核心流程（注册 → 问卷 → AI 生成 → 结果页）已跑通
- 人工测试发现两类问题需要修复

---

## 需要解决的问题

### 问题一：题库需要重新设计

当前题库（`docs/DATABASE_SCHEMA.sql` 末尾的 INSERT 语句）是占位数据，不符合产品定位。

**你的任务**：
1. 先读 `PRD.md` 理解产品定位（围绕手艺本身、挖掘"来时路"）
2. 与用户确认新题库的方向和问题内容
3. 重新设计题库，更新 `docs/DATABASE_SCHEMA.sql` 中的 INSERT 语句
4. 更新数据库：`docker-compose down -v && docker-compose up --build`

题库要求：
- 问题要能采集到足够信息，让 AI 生成有质感的 2000 字人物小传
- 问题要自然、有温度，不像填表格
- 支持追问（followups）机制
- 数据结构必须符合现有 `questionnaires.questions` 的 JSONB 格式（见 `frontend/src/stores/questionnaire.ts` 中的 `Question` 接口）

### 问题二：功能不完善，存在错误理解

人工测试发现多处功能问题，需要你：
1. 先完整阅读以下文件，理解现有实现：
   - `frontend/src/pages/story/result.vue`
   - `frontend/src/pages/share/share.vue`
   - `frontend/src/pages/share/share-view.vue`
   - `frontend/src/pages/story/edit.vue`
   - `frontend/src/pages/supplement/supplement-add.vue`
   - `frontend/src/pages/supplement/supplement-list.vue`
   - `backend/src/controllers/share.ts`
   - `backend/src/services/share.ts`
2. 与用户逐一确认哪些功能有问题、期望行为是什么
3. 按后端优先原则修复（先后端，再前端）

**已知的具体问题**（需要进一步确认细节）：
- 分享功能流程不完整（用户卡在分享环节）
- 结果页有功能逻辑错误
- 其他问题需要用户描述

---

## 关键约束（来自 CLAUDE.md）

- **后端优先**：严禁在后端完成前修改前端代码
- **不引入新库**：不用 moment.js、lodash、antd 等重型库
- **原子操作**：数据库关键操作必须用事务
- **只改必要的**：不要顺手重构没坏的代码

---

## 环境信息

```
前端：http://localhost:5174
后端：http://localhost:3000
健康检查：curl http://localhost:3000/health
数据库：PostgreSQL，通过 docker-compose 管理
DeepSeek API Key：已配置在 docker-compose.yml 和 backend/.env
```

---

## 工作方式

1. **先读文档，再动手**
2. **遇到不确定的，问用户**，不要自己猜
3. **每次修改后验证**：后端改动用 curl 测试，前端改动在浏览器确认
4. **题库和功能问题分开处理**，不要同时改两件事

---

开始前，先读完上面列出的所有文档，然后告诉用户你的理解和计划，等用户确认后再动手。
