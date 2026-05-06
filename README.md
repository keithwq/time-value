# time_value - 非遗文化传承 AI 采集生成平台

## 项目简介

time_value 是一个面向手艺人、艺术家、非遗传承人的 AI 采集与生成平台，用于沉淀围绕手艺、传承与人生经历的人物故事。

**核心产物**：一版 `1200-1500` 字、可直接阅读和分享的人物小传。

## 技术栈

- **前端**：uni-app + Vue 3 + TypeScript
- **后端**：Node.js + Express + TypeScript
- **数据库**：PostgreSQL
- **缓存**：Redis
- **部署**：Docker + docker-compose

## 项目结构

```text
time_value/
├── backend/               # 后端服务
├── frontend/              # 前端应用
├── docs/                  # 文档
├── tasks/                 # 任务清单
├── docker-compose.yml
├── AGENTS.md
├── PRD.md
└── IMPLEMENTATION_PLAN.md
```

## 快速开始

### 前置要求

- Docker 和 docker-compose
- Node.js 20+

### 使用 Docker 启动

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
docker-compose up
```

服务地址：

- 后端 API：`http://localhost:3000`
- 前端应用：`http://localhost:5173`
- PostgreSQL：`localhost:5432`
- Redis：`localhost:6379`

### 本地开发

后端：

```bash
cd backend
npm install
npm run dev
```

前端：

```bash
cd frontend
npm install
npm run dev
```

## 文档

- [架构设计](docs/ARCHITECTURE.md) - 系统架构和设计
- [数据库 Schema](docs/DATABASE_SCHEMA.sql) - 数据库表结构
- [API 文档](docs/API.md) - 接口定义
- [商业化方案](docs/MONETIZATION_PLAN.md) - 会员与增值服务分支职责与一期边界
- [项目契约](AGENTS.md) - 编码原则与工程纪律
- [产品需求](PRD.md) - 产品定位与商业模式
- [实施计划](IMPLEMENTATION_PLAN.md) - 分阶段开发计划

## 开发规范

- 使用 ESLint 进行代码检查
- 使用 Prettier 进行格式化
- 使用 TypeScript 做类型检查
- 提交遵循 Conventional Commits：`feat:`、`fix:`、`docs:`、`refactor:`、`test:`、`chore:`

## 部署

生产环境部署到腾讯云或阿里云，部署细节后续补充。
