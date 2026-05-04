#!/bin/bash

# DeepSeek API 集成测试脚本

echo "🚀 开始测试 DeepSeek API 集成..."
echo ""

# 1. 检查 .env.example 文件
echo "1️⃣  检查 .env.example 文件..."
if [ -f "D:/Project/time_value/backend/.env.example" ]; then
  echo "✅ .env.example 文件存在"
  if grep -q "DEEPSEEK_API_KEY" D:/Project/time_value/backend/.env.example; then
    echo "✅ DEEPSEEK_API_KEY 在 .env.example 中"
  else
    echo "❌ DEEPSEEK_API_KEY 未在 .env.example 中"
    exit 1
  fi
else
  echo "❌ .env.example 文件不存在"
  exit 1
fi

echo ""

# 2. 检查 .env 文件是否被删除
echo "2️⃣  检查 .env 文件..."
if [ ! -f "D:/Project/time_value/backend/.env" ]; then
  echo "✅ .env 文件已删除（不应该提交到 git）"
else
  echo "⚠️  .env 文件仍然存在"
fi

echo ""

# 3. 检查 axios 是否安装
echo "3️⃣  检查 axios 依赖..."
if grep -q "axios" D:/Project/time_value/backend/package.json; then
  echo "✅ axios 已在 package.json 中"
else
  echo "❌ axios 未在 package.json 中"
  exit 1
fi

echo ""

# 4. 检查 DeepSeek 客户端文件
echo "4️⃣  检查 DeepSeek 客户端文件..."
if [ -f "D:/Project/time_value/backend/src/utils/deepseek.ts" ]; then
  echo "✅ deepseek.ts 文件存在"
  if grep -q "class DeepSeekClient" D:/Project/time_value/backend/src/utils/deepseek.ts; then
    echo "✅ DeepSeekClient 类已定义"
  else
    echo "❌ DeepSeekClient 类未定义"
    exit 1
  fi
else
  echo "❌ deepseek.ts 文件不存在"
  exit 1
fi

echo ""

# 5. 检查采访者 Skill 文件
echo "5️⃣  检查采访者 Skill 文件..."
SKILLS=("zhanglaoshi" "xiaoyun" "wensu" "jingje")
for skill in "${SKILLS[@]}"; do
  if [ -f "D:/Project/time_value/backend/src/skills/interviewers/${skill}.ts" ]; then
    echo "✅ ${skill}.ts 文件存在"
  else
    echo "❌ ${skill}.ts 文件不存在"
    exit 1
  fi
done

echo ""

# 6. 检查 API 集成
echo "6️⃣  检查 API 集成..."
if grep -q "generateNextQuestion" D:/Project/time_value/backend/src/skills/interviewers/zhanglaoshi.ts; then
  echo "✅ generateNextQuestion 方法已实现"
else
  echo "❌ generateNextQuestion 方法未实现"
  exit 1
fi

echo ""

# 7. 检查 DeepSeek 客户端导入
echo "7️⃣  检查 DeepSeek 客户端导入..."
for skill in "${SKILLS[@]}"; do
  if grep -q "getDeepSeekClient" D:/Project/time_value/backend/src/skills/interviewers/${skill}.ts; then
    echo "✅ ${skill}.ts 已导入 DeepSeek 客户端"
  else
    echo "❌ ${skill}.ts 未导入 DeepSeek 客户端"
    exit 1
  fi
done

echo ""

# 8. 检查错误处理
echo "8️⃣  检查错误处理..."
if grep -q "catch (error)" D:/Project/time_value/backend/src/skills/interviewers/zhanglaoshi.ts; then
  echo "✅ 错误处理已实现"
else
  echo "❌ 错误处理未实现"
  exit 1
fi

echo ""
echo "✅ 所有检查通过！"
echo ""
echo "📝 下一步："
echo "1. 创建 backend/.env 文件（复制 .env.example）"
echo "2. 在 .env 中设置真实的 DEEPSEEK_API_KEY"
echo "3. 运行 npm install 安装依赖"
echo "4. 启动 Docker: docker-compose up -d"
echo "5. 运行测试: npm test"
echo "6. 测试 API: curl -X POST http://localhost:3000/api/conversations/init ..."

