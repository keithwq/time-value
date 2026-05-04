# 后端对话流引擎 - 快速测试指南

## 环境准备

### 1. 启动 Docker 容器
```bash
cd D:\Project\time_value
docker-compose up -d
```

### 2. 验证数据库连接
```bash
curl http://localhost:3000/health
```

预期响应：
```json
{
  "code": 0,
  "message": "ok",
  "database": "connected"
}
```

---

## API 测试

### 1. 初始化对话

**请求**：
```bash
curl -X POST http://localhost:3000/api/conversations/init \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-123",
    "interviewerId": "zhanglaoshi"
  }'
```

**预期响应**：
```json
{
  "code": 200,
  "data": {
    "conversationId": "550e8400-e29b-41d4-a716-446655440000",
    "firstQuestion": {
      "id": "t1_profile",
      "type": "question",
      "content": "您希望我们在故事里怎么称呼您？",
      "hint": "真名、笔名、大家习惯叫的名字都可以。这篇故事的主角是您。",
      "category": "opening",
      "defaultNext": "t2_craft"
    },
    "interviewer": {
      "id": "zhanglaoshi",
      "name": "张老师",
      "avatar": "/avatars/zhanglaoshi.png",
      "greeting": "您好，我是张老师。我是一个口述历史工作者，很高兴认识您。您的故事对我来说很珍贵。"
    }
  }
}
```

**保存 conversationId**：
```
conversationId = "550e8400-e29b-41d4-a716-446655440000"
```

---

### 2. 获取当前问题

**请求**：
```bash
curl http://localhost:3000/api/conversations/{conversationId}/current
```

**示例**：
```bash
curl http://localhost:3000/api/conversations/550e8400-e29b-41d4-a716-446655440000/current
```

**预期响应**：
```json
{
  "code": 200,
  "data": {
    "question": {
      "id": "t1_profile",
      "type": "question",
      "content": "您希望我们在故事里怎么称呼您？",
      "hint": "真名、笔名、大家习惯叫的名字都可以。这篇故事的主角是您。",
      "category": "opening",
      "defaultNext": "t2_craft"
    }
  }
}
```

---

### 3. 提交回答

**请求**：
```bash
curl -X POST http://localhost:3000/api/conversations/{conversationId}/answer \
  -H "Content-Type: application/json" \
  -d '{
    "answer": "我叫李蛋",
    "interviewerId": "zhanglaoshi"
  }'
```

**示例**：
```bash
curl -X POST http://localhost:3000/api/conversations/550e8400-e29b-41d4-a716-446655440000/answer \
  -H "Content-Type: application/json" \
  -d '{
    "answer": "我叫李蛋",
    "interviewerId": "zhanglaoshi"
  }'
```

**预期响应**：
```json
{
  "code": 200,
  "data": {
    "nextQuestion": {
      "id": "t2_craft",
      "type": "question",
      "content": "您从事什么手艺或工作？",
      "hint": "可以是传统手艺、现代职业，或者您最擅长的事。",
      "category": "opening",
      "defaultNext": "t3_family"
    },
    "interviewerResponse": "这是一个很有意思的名字。您能给我讲讲，您是怎么开始做这门手艺的吗？",
    "followUpQuestions": null,
    "isComplete": false,
    "answeredCount": 1,
    "totalCount": 16,
    "answerId": null
  }
}
```

---

### 4. 获取对话状态

**请求**：
```bash
curl http://localhost:3000/api/conversations/{conversationId}/status
```

**示例**：
```bash
curl http://localhost:3000/api/conversations/550e8400-e29b-41d4-a716-446655440000/status
```

**预期响应**：
```json
{
  "code": 200,
  "data": {
    "conversationId": "550e8400-e29b-41d4-a716-446655440000",
    "userId": "user-123",
    "interviewerId": "zhanglaoshi",
    "status": "active",
    "answeredCount": 1,
    "totalCount": 16,
    "progress": 6,
    "createdAt": 1714700000000,
    "updatedAt": 1714700010000,
    "completedAt": null
  }
}
```

---

### 5. 获取完整对话信息

**请求**：
```bash
curl http://localhost:3000/api/conversations/{conversationId}
```

**示例**：
```bash
curl http://localhost:3000/api/conversations/550e8400-e29b-41d4-a716-446655440000
```

**预期响应**：
```json
{
  "code": 200,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "userId": "user-123",
    "interviewerId": "zhanglaoshi",
    "currentNodeId": "t2_craft",
    "history": [
      {
        "nodeId": "t1_profile",
        "question": "您希望我们在故事里怎么称呼您？",
        "answer": "我叫李蛋",
        "timestamp": 1714700010000,
        "interviewerResponse": "这是一个很有意思的名字。"
      }
    ],
    "answersTree": {
      "t1_profile": {
        "customValue": "我叫李蛋",
        "selectedOptions": [],
        "textDetail": "",
        "nestedAnswers": {}
      }
    },
    "status": "active",
    "createdAt": 1714700000000,
    "updatedAt": 1714700010000,
    "completedAt": null
  }
}
```

---

## 完整对话流程测试

### 脚本：快速完成一个完整对话

```bash
#!/bin/bash

# 1. 初始化对话
echo "1. 初始化对话..."
INIT_RESPONSE=$(curl -s -X POST http://localhost:3000/api/conversations/init \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user-'$(date +%s)'",
    "interviewerId": "zhanglaoshi"
  }')

CONVERSATION_ID=$(echo $INIT_RESPONSE | jq -r '.data.conversationId')
echo "对话 ID: $CONVERSATION_ID"

# 2. 提交 16 个回答
ANSWERS=(
  "我叫李蛋"
  "我是一个木匠"
  "我有一个儿子和一个女儿"
  "我长大在四川的山里"
  "我上过小学"
  "我跟我父亲学的木工"
  "最大的困难是市场竞争"
  "我最骄傲的是做过一个很大的家具"
  "现在用了电动工具，效率提高了"
  "木工对我来说是生计和热爱"
  "现在我每天都在工作室里工作"
  "我想把这门手艺传给我的儿子"
  "我是一个手艺人"
  "我希望这门手艺能继续传承下去"
  "我想留下一些好的作品"
  "我想对年轻人说，坚持很重要"
)

for i in "${!ANSWERS[@]}"; do
  echo ""
  echo "提交回答 $((i+1))/16: ${ANSWERS[$i]}"
  
  ANSWER_RESPONSE=$(curl -s -X POST http://localhost:3000/api/conversations/$CONVERSATION_ID/answer \
    -H "Content-Type: application/json" \
    -d "{
      \"answer\": \"${ANSWERS[$i]}\",
      \"interviewerId\": \"zhanglaoshi\"
    }")
  
  IS_COMPLETE=$(echo $ANSWER_RESPONSE | jq -r '.data.isComplete')
  ANSWERED_COUNT=$(echo $ANSWER_RESPONSE | jq -r '.data.answeredCount')
  
  echo "已回答: $ANSWERED_COUNT/16, 完成: $IS_COMPLETE"
  
  if [ "$IS_COMPLETE" = "true" ]; then
    ANSWER_ID=$(echo $ANSWER_RESPONSE | jq -r '.data.answerId')
    echo ""
    echo "✅ 对话完成！"
    echo "答案 ID: $ANSWER_ID"
    break
  fi
done

# 3. 获取最终状态
echo ""
echo "3. 获取最终对话状态..."
curl -s http://localhost:3000/api/conversations/$CONVERSATION_ID/status | jq '.'
```

---

## 错误处理测试

### 1. 无效的采访者 ID

**请求**：
```bash
curl -X POST http://localhost:3000/api/conversations/init \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-123",
    "interviewerId": "invalid-interviewer"
  }'
```

**预期响应**：
```json
{
  "code": 400,
  "message": "Unknown interviewer: invalid-interviewer"
}
```

### 2. 缺少必要参数

**请求**：
```bash
curl -X POST http://localhost:3000/api/conversations/init \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-123"
  }'
```

**预期响应**：
```json
{
  "code": 400,
  "message": "Missing userId or interviewerId"
}
```

### 3. 不存在的对话

**请求**：
```bash
curl http://localhost:3000/api/conversations/non-existent-id/current
```

**预期响应**：
```json
{
  "code": 500,
  "message": "Internal server error"
}
```

---

## 数据库验证

### 查看对话记录

```sql
-- 连接到数据库
psql -U postgres -d time_value -h localhost

-- 查看所有对话
SELECT id, user_id, interviewer_id, status, answered_count, created_at 
FROM conversations 
ORDER BY created_at DESC;

-- 查看特定对话的历史
SELECT history FROM conversations 
WHERE id = '550e8400-e29b-41d4-a716-446655440000';

-- 查看答案树
SELECT answers_tree FROM conversations 
WHERE id = '550e8400-e29b-41d4-a716-446655440000';

-- 查看已转换的答案记录
SELECT id, user_id, questionnaire_id, status, created_at 
FROM answers 
ORDER BY created_at DESC;
```

---

## 性能测试

### 并发对话测试

```bash
#!/bin/bash

# 创建 10 个并发对话
for i in {1..10}; do
  (
    curl -s -X POST http://localhost:3000/api/conversations/init \
      -H "Content-Type: application/json" \
      -d "{
        \"userId\": \"user-$i\",
        \"interviewerId\": \"zhanglaoshi\"
      }" | jq '.data.conversationId'
  ) &
done

wait
echo "✅ 10 个并发对话创建完成"
```

---

## 故障排查

### 问题 1：数据库连接失败

**症状**：`/health` 返回 `database: disconnected`

**解决方案**：
```bash
# 检查 Docker 容器状态
docker-compose ps

# 查看 PostgreSQL 日志
docker-compose logs postgres

# 重启数据库
docker-compose restart postgres
```

### 问题 2：对话初始化失败

**症状**：`POST /api/conversations/init` 返回 500 错误

**解决方案**：
```bash
# 检查后端日志
docker-compose logs backend

# 验证数据库表是否创建
docker-compose exec postgres psql -U postgres -d time_value -c "\dt conversations"
```

### 问题 3：回答处理失败

**症状**：`POST /api/conversations/:id/answer` 返回 500 错误

**解决方案**：
```bash
# 检查对话是否存在
curl http://localhost:3000/api/conversations/{conversationId}

# 检查采访者 ID 是否有效
# 有效的采访者 ID: wensu, jingje, zhanglaoshi, xiaoyun
```

---

## 验证清单

- [ ] 数据库连接正常
- [ ] 对话初始化成功
- [ ] 第一个问题正确（t1_profile）
- [ ] 回答处理成功
- [ ] 下一个问题正确（t2_craft）
- [ ] 对话状态更新正确
- [ ] 16 个问题流程完整
- [ ] 对话完成检测正确
- [ ] 答案转换成功
- [ ] 错误处理完善
- [ ] 性能满足要求（< 2s）

---

## 下一步

完成以上测试后，可以进行：

1. **AI 集成测试** - 验证 `generateNextQuestion()` 的 AI 调用
2. **前端集成测试** - 验证前端与后端的通信
3. **端到端测试** - 完整的用户流程测试
4. **性能优化** - 根据测试结果优化性能
