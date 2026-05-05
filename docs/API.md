# time_value API 文档

## 基础信息

**基础 URL**：`https://api.time-value.com/api`  
**版本**：v1  
**认证**：JWT Bearer Token  
**内容类型**：application/json

---

## 响应格式

所有 API 响应都遵循统一的格式：

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

### 响应字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| code | number | 状态码，0 表示成功 |
| message | string | 状态消息 |
| data | object | 响应数据 |

### 错误响应

```json
{
  "code": 400,
  "message": "请求参数错误",
  "errors": [
    {
      "field": "phone",
      "message": "手机号格式不正确"
    }
  ]
}
```

---

## 错误码

| 错误码 | HTTP 状态码 | 含义 |
|--------|-----------|------|
| 0 | 200 | 成功 |
| 400 | 400 | 请求参数错误 |
| 401 | 401 | 未认证（缺少 token） |
| 403 | 403 | 无权限 |
| 404 | 404 | 资源不存在 |
| 409 | 409 | 冲突（如重复注册） |
| 500 | 500 | 服务器错误 |

---

## 认证 API

### POST /auth/register

注册新用户

**请求头**：
```
Content-Type: application/json
```

**请求体**：
```json
{
  "phone": "13800138000",
  "password": "password123",
  "name": "张三"
}
```

**请求字段说明**：

| 字段 | 类型 | 必需 | 说明 |
|------|------|------|------|
| phone | string | 是 | 手机号，11 位 |
| password | string | 是 | 密码，至少 6 位 |
| name | string | 是 | 用户名 |

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "user_id": 1,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**错误情况**：
- 手机号已注册：code 409
- 手机号格式不正确：code 400
- 密码过短：code 400

---

### POST /auth/login

用户登录

**请求体**：
```json
{
  "phone": "13800138000",
  "password": "password123"
}
```

**请求字段说明**：

| 字段 | 类型 | 必需 | 说明 |
|------|------|------|------|
| phone | string | 是 | 手机号 |
| password | string | 是 | 密码 |

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "user_id": 1,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "张三",
      "phone": "13800138000",
      "avatar_url": null,
      "bio": null
    }
  }
}
```

**错误情况**：
- 用户不存在：code 404
- 密码错误：code 401

---

## 问卷 API

### GET /questionnaires/current

获取当前问卷

**请求头**：
```
Authorization: Bearer {token}
```

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1,
    "title": "基础信息采集",
    "description": "采集您的基本信息",
    "version": 1,
    "questions": [
      {
        "id": "q1",
        "type": "text",
        "question": "你叫什么名字？",
        "placeholder": "请输入您的名字",
        "required": true
      },
      {
        "id": "q2",
        "type": "number",
        "question": "你今年多少岁？",
        "required": true
      },
      {
        "id": "q3",
        "type": "textarea",
        "question": "请简述你的手艺/艺术特长",
        "required": true
      }
    ]
  }
}
```

**问题类型**：
- `text`：单行文本
- `textarea`：多行文本
- `number`：数字
- `select`：下拉选择
- `radio`：单选
- `checkbox`：多选

---

### GET /answers/current

获取当前回答（草稿）

**请求头**：
```
Authorization: Bearer {token}
```

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1,
    "questionnaire_id": 1,
    "answers": {
      "q1": "张三",
      "q2": 50,
      "q3": "我是一位木雕艺术家"
    },
    "status": "draft",
    "created_at": "2026-04-28T10:00:00Z",
    "updated_at": "2026-04-28T10:30:00Z"
  }
}
```

**错误情况**：
- 未找到回答：code 404（返回空数据）

---

### POST /answers/save

保存回答

**请求头**：
```
Authorization: Bearer {token}
Content-Type: application/json
```

**请求体**：
```json
{
  "answers": {
    "q1": "张三",
    "q2": 50,
    "q3": "我是一位木雕艺术家"
  }
}
```

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1
  }
}
```

---

### POST /answers/submit

提交回答

**请求头**：
```
Authorization: Bearer {token}
```

**请求体**：
```json
{
  "answer_id": 1
}
```

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1,
    "status": "submitted"
  }
}
```

---

## 生成 API

### ?????????

- ???????????????????????????
- ????????? `1200-1500` ?
- ?????? `1` ?????????????????
- ??????????????`theme_expansion` ? `memoir_expansion`
- ??????????????????????????

### POST /stories/generate

生成故事

**请求头**：
```
Authorization: Bearer {token}
Content-Type: application/json
```

**请求体**：
```json
{
  "answer_id": 1
}
```

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "story_id": 1,
    "title": "张三的故事",
    "content": "张三是一位资深的木雕艺术家...",
    "summary": "一位传承木雕技艺的艺术家",
    "ai_generated": true,
    "created_at": "2026-04-28T10:00:00Z"
  }
}
```

**说明**：
- 生成过程可能需要几秒钟
- 前端可以轮询此接口或使用 WebSocket 获取实时进度

---

### POST /stories/:id/polish

AI 润色故事

**请求头**：
```
Authorization: Bearer {token}
Content-Type: application/json
```

**请求体**：
```json
{
  "style": "文学风格"
}
```

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "content": "润色后的故事内容..."
  }
}
```

---

## 故事管理 API

### GET /stories/:id

获取故事详情

**请求头**：
```
Authorization: Bearer {token}
```

**路径参数**：

| 参数 | 类型 | 说明 |
|------|------|------|
| id | number | 故事 ID |

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1,
    "user_id": 1,
    "title": "张三的故事",
    "content": "张三是一位资深的木雕艺术家...",
    "summary": "一位传承木雕技艺的艺术家",
    "version": 1,
    "status": "draft",
    "ai_generated": true,
    "created_at": "2026-04-28T10:00:00Z",
    "updated_at": "2026-04-28T10:00:00Z"
  }
}
```

---

### PUT /stories/:id

更新故事

**请求头**：
```
Authorization: Bearer {token}
Content-Type: application/json
```

**请求体**：
```json
{
  "title": "新标题",
  "content": "新内容"
}
```

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1,
    "version": 2
  }
}
```

---

### POST /stories/:id/publish

发布故事

**请求头**：
```
Authorization: Bearer {token}
```

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1,
    "status": "published"
  }
}
```

---

### DELETE /stories/:id

删除故事

**请求头**：
```
Authorization: Bearer {token}
```

**响应**：
```json
{
  "code": 0,
  "message": "success"
}
```

---

## 补充 API

### POST /supplements

添加补充

**请求头**：
```
Authorization: Bearer {token}
Content-Type: application/json
```

**请求体**：
```json
{
  "story_id": 1,
  "contributor_name": "李四",
  "contributor_relation": "child",
  "content": "我想补充一些关于父亲早年的故事..."
}
```

**请求字段说明**：

| 字段 | 类型 | 必需 | 说明 |
|------|------|------|------|
| story_id | number | 是 | 故事 ID |
| contributor_name | string | 是 | 补充者名字 |
| contributor_relation | string | 是 | 补充者关系（child、student、friend 等） |
| content | string | 是 | 补充内容 |

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1
  }
}
```

---

### GET /stories/:id/supplements

获取故事的所有补充

**请求头**：
```
Authorization: Bearer {token}
```

**查询参数**：

| 参数 | 类型 | 说明 |
|------|------|------|
| status | string | 筛选状态（pending、approved、rejected） |
| page | number | 页码，默认 1 |
| limit | number | 每页数量，默认 10 |

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "total": 2,
    "page": 1,
    "limit": 10,
    "items": [
      {
        "id": 1,
        "story_id": 1,
        "contributor_name": "李四",
        "contributor_relation": "child",
        "content": "我想补充一些关于父亲早年的故事...",
        "status": "approved",
        "created_at": "2026-04-28T10:00:00Z"
      }
    ]
  }
}
```

---

### PUT /supplements/:id/approve

批准补充

**请求头**：
```
Authorization: Bearer {token}
```

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1,
    "status": "approved"
  }
}
```

---

### PUT /supplements/:id/reject

拒绝补充

**请求头**：
```
Authorization: Bearer {token}
Content-Type: application/json
```

**请求体**：
```json
{
  "reason": "内容不符合要求"
}
```

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1,
    "status": "rejected"
  }
}
```

---

## 分享 API

### POST /shares

创建分享链接

**请求头**：
```
Authorization: Bearer {token}
Content-Type: application/json
```

**请求体**：
```json
{
  "story_id": 1,
  "share_type": "view",
  "expires_in": 7
}
```

**请求字段说明**：

| 字段 | 类型 | 必需 | 说明 |
|------|------|------|------|
| story_id | number | 是 | 故事 ID |
| share_type | string | 是 | 分享类型（view、edit） |
| expires_in | number | 否 | 过期时间（天数），默认 30 天 |

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1,
    "share_token": "abc123def456...",
    "share_url": "https://time-value.com/share/abc123def456",
    "expires_at": "2026-05-28T10:00:00Z"
  }
}
```

---

### GET /shares/:token

获取分享内容（无需认证）

**路径参数**：

| 参数 | 类型 | 说明 |
|------|------|------|
| token | string | 分享令牌 |

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "story": {
      "id": 1,
      "title": "张三的故事",
      "content": "张三是一位资深的木雕艺术家...",
      "summary": "一位传承木雕技艺的艺术家",
      "created_at": "2026-04-28T10:00:00Z"
    },
    "supplements": [
      {
        "id": 1,
        "contributor_name": "李四",
        "contributor_relation": "child",
        "content": "补充内容...",
        "status": "approved",
        "created_at": "2026-04-28T10:00:00Z"
      }
    ],
    "share_type": "view"
  }
}
```

**错误情况**：
- 分享链接不存在：code 404
- 分享链接已过期：code 403

---

### DELETE /shares/:id

删除分享链接

**请求头**：
```
Authorization: Bearer {token}
```

**响应**：
```json
{
  "code": 0,
  "message": "success"
}
```

---

## 用户 API

### GET /users/profile

获取个人信息

**请求头**：
```
Authorization: Bearer {token}
```

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1,
    "name": "张三",
    "phone": "13800138000",
    "avatar_url": "https://...",
    "bio": "一位资深的木雕艺术家",
    "role": "user",
    "created_at": "2026-04-28T10:00:00Z"
  }
}
```

---

### PUT /users/profile

更新个人信息

**请求头**：
```
Authorization: Bearer {token}
Content-Type: application/json
```

**请求体**：
```json
{
  "name": "张三",
  "avatar_url": "https://...",
  "bio": "一位资深的木雕艺术家"
}
```

**响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1,
    "name": "张三",
    "avatar_url": "https://...",
    "bio": "一位资深的木雕艺术家"
  }
}
```

---

### POST /users/change-password

修改密码

**请求头**：
```
Authorization: Bearer {token}
Content-Type: application/json
```

**请求体**：
```json
{
  "old_password": "oldpassword123",
  "new_password": "newpassword123"
}
```

**响应**：
```json
{
  "code": 0,
  "message": "success"
}
```

**错误情况**：
- 旧密码错误：code 401

---

## 分页

支持分页的 API 使用以下查询参数：

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| page | number | 1 | 页码 |
| limit | number | 10 | 每页数量 |

分页响应格式：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "items": [...]
  }
}
```

---

## 速率限制

- 认证 API：每分钟 5 次请求
- 其他 API：每分钟 60 次请求
- 生成 API：每小时 10 次请求

超过限制时返回 429 Too Many Requests。

---

## 时间格式

所有时间戳使用 ISO 8601 格式：`2026-04-28T10:00:00Z`

---

## 常见错误

### 401 Unauthorized
- 缺少 Authorization 头
- Token 无效或已过期
- Token 格式不正确

**解决方案**：重新登录获取新 token

### 403 Forbidden
- 无权限访问资源
- 分享链接已过期

**解决方案**：检查权限或重新获取分享链接

### 404 Not Found
- 资源不存在

**解决方案**：检查资源 ID 是否正确

### 409 Conflict
- 手机号已注册
- 资源已存在

**解决方案**：使用不同的手机号或检查资源是否已存在
