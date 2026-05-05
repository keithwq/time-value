# time_value - 非遗文化传承 AI 采集生成平台

## 项目简介

time_value 是一个非遗文化传承 AI 采集生成平台，通过 AI 采集和生成，帮助手艺人、艺术家、非遗传承人留下围绕手艺/艺术本身、挖掘"来时路"的人生故事。

**核心产物**：一版约 2000 字的人物小传

## 技术栈

- **前端**：uni-app + Vue 3 + TypeScript
- **后端**：Node.js + Express + TypeScript
- **数据库**：PostgreSQL
- **缓存**：Redis
- **部署**：Docker + docker-compose

## 项目结构

```
time_value/
├── backend/              # 后端服务
│   ├── src/
│   │   ├── controllers/  # 控制器
│   │   ├── services/     # 业务逻辑
│   │   ├── models/       # 数据模型
│   │   ├── middleware/   # 中间件
│   │   ├── utils/        # 工具函数
│   │   ├── routes/       # 路由
│   │   ├── app.ts        # Express 应用
│   │   └── index.ts      # 启动文件
│   ├── tests/            # 测试
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── frontend/             # 前端应用
│   ├── src/
│   │   ├── pages/        # 页面
│   │   ├── components/   # 组件
│   │   ├── stores/       # Pinia 状态管理
│   │   ├── utils/        # 工具函数
│   │   ├── App.vue
│   │   └── main.ts
│   ├── index.html
│   ├── Dockerfile
│   ├── vite.config.ts
│   ├── package.json
│   └── tsconfig.json
├── docs/                 # 文档
│   ├── ARCHITECTURE.md   # 架构设计
│   ├── DATABASE_SCHEMA.sql # 数据库 schema
│   └── API.md            # API 文档
├── docker-compose.yml    # Docker 编排
├── CLAUDE.md             # 项目契约
├── PRD.md                # 产品需求
└── IMPLEMENTATION_PLAN.md # 实施计划
```

## 快速开始

### 前置要求

- Docker 和 docker-compose
- Node.js 20+（本地开发）

### 使用 Docker 启动

```bash
# 复制环境变量文件
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 启动所有服务
docker-compose up

# 服务地址
# 后端 API: http://localhost:5000
# 前端应用: http://localhost:5174
# PostgreSQL: localhost:5432
# Redis: localhost:6379
```

本地验证前请先确认 `5000`、`5174`、`5432`、`6379` 没有被其他本机进程占用，否则 Docker 容器会停在 `created` 状态。

### 本地开发

**后端**：
```bash
cd backend
npm install
npm run dev
```

**前端**：
```bash
cd frontend
npm install
npm run dev
```

## 文档

- [架构设计](docs/ARCHITECTURE.md) - 系统架构和设计
- [数据库 Schema](docs/DATABASE_SCHEMA.sql) - 数据库表结构
- [API 文档](docs/API.md) - API 端点和规范
- [项目契约](CLAUDE.md) - 编码原则和规范
- [产品需求](PRD.md) - 产品功能和定位
- [实施计划](IMPLEMENTATION_PLAN.md) - 分阶段开发计划
- [部署文档](docs/DEPLOYMENT.md) - 本地验证和生产部署说明

## 开发规范

### 代码风格

- 使用 ESLint 进行代码检查
- 使用 Prettier 进行代码格式化
- 使用 TypeScript 进行类型检查

### 提交规范

遵循 Conventional Commits 规范：
- `feat:` 新功能
- `fix:` 修复 bug
- `docs:` 文档更新
- `refactor:` 代码重构
- `test:` 测试相关
- `chore:` 构建、依赖等

### 测试

- 后端测试覆盖率 >80%
- 前端组件测试

## 部署

### 生产环境

部署到腾讯云或阿里云，详见 [部署文档](docs/DEPLOYMENT.md)

生产部署示例文件：

- [docker-compose.prod.yml](/D:/Project/time_value/docker-compose.prod.yml)
- [deploy/nginx.conf](/D:/Project/time_value/deploy/nginx.conf)
- [deploy/nginx.ssl.conf](/D:/Project/time_value/deploy/nginx.ssl.conf)
- [backend/.env.production.example](/D:/Project/time_value/backend/.env.production.example)
- [.env.production.example](/D:/Project/time_value/.env.production.example)

## 许可证

MIT

## 联系方式

如有问题，请提交 Issue 或联系项目维护者。
- [?????](docs/MONETIZATION_PLAN.md) - ????????????????
