# time_value API 文档

## 基础信息

- **基础 URL**：`https://api.time-value.com/api`
- **版本**：`v1`
- **认证**：JWT Bearer Token
- **内容类型**：`application/json`

---

## 响应格式

所有 API 响应统一为：

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

错误响应：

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

## 认证 API

### POST /auth/register

注册新用户。

请求体：

```json
{
  "phone": "13800138000",
  "password": "password123",
  "name": "张三"
}
```

### POST /auth/login

用户登录。

请求体：

```json
{
  "phone": "13800138000",
  "password": "password123"
}
```

---

## 问卷 API

### GET /questionnaires/current

获取当前问卷。

### GET /answers/current

获取当前草稿回答。

### POST /answers/save

保存回答草稿。

### POST /answers/submit

提交回答。

---

## 生成 API

一期商业化补充约定：

- 免费生成产出为可直接阅读和分享的基础成稿，目标长度为 `1200-1500` 字。
- 每个用户仅有 `1` 次免费润色机会，且只覆盖免费稿长度范围。
- 付费升级只区分 `theme_expansion`（主题深写）与 `memoir_expansion`（人生回顾）两类权益。
- 一期只做站内订单与权益生效，不在此阶段定义真实支付接入流程。

### POST /stories/generate

生成故事。

请求体：

```json
{
  "answer_id": 1
}
```

示例响应：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "story_id": 1,
    "title": "张三的人物小传",
    "content": "这里是生成后的人物小传正文……",
    "summary": "这里是故事摘要……",
    "ai_generated": true,
    "created_at": "2026-04-28T10:00:00Z"
  }
}
```

### POST /stories/:id/polish

对故事进行 AI 润色。

一期说明：

- 本接口用于承接免费润色以及后续已购权益触发的润色或扩写流程。
- 首版不再单独定义 `polish_service` 作为独立售卖项。
- 实际可用能力归属免费润色、主题深写或人生回顾权益校验。

请求体：

```json
{
  "style": "文学风格"
}
```

示例响应：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "content": "润色后的故事内容……"
  }
}
```

---

## 故事管理 API

### GET /stories/:id

获取故事详情。

### PUT /stories/:id

更新故事内容。

### POST /stories/:id/publish

发布故事。

### DELETE /stories/:id

删除故事。

---

## 补充 API

### POST /supplements

添加补充内容。

### GET /stories/:id/supplements

获取故事下的补充内容。

### PUT /supplements/:id/approve

批准补充内容。

### PUT /supplements/:id/reject

拒绝补充内容。

---

## 分享 API

### POST /shares

创建分享链接。

### GET /shares/:token

获取分享内容，无需登录。

### DELETE /shares/:id

删除分享链接。

---

## 用户 API

### GET /users/profile

获取个人信息。

### PUT /users/profile

更新个人信息。

### POST /users/change-password

修改密码。

---

## 通用约束

- 所有时间使用 ISO 8601 UTC 格式，例如 `2026-04-28T10:00:00Z`
- 认证 API 限流：每分钟 `5` 次
- 普通 API 限流：每分钟 `60` 次
- 生成相关 API 限流：每小时 `10` 次

### GET /users/entitlements

��ѯ�û���ǰ���õ����Ȩ�����ѹ�Ȩ�档

---

## ���� API

### POST /orders

����վ�ڶ�����

�����壺

```json
{
  "product_code": "theme_expansion",
  "story_id": 1
}
```

### GET /orders/:id

��ѯ�������顣

### POST /orders/:id/mark-paid

�װ�����ģ�ⶩ��֧���ɹ���������Ȩ����Ч��
