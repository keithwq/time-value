-- time_value 数据库 Schema
-- PostgreSQL 11+

-- 用户表
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  phone VARCHAR(20) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100),
  avatar_url VARCHAR(255),
  bio TEXT,
  role VARCHAR(20) DEFAULT 'user', -- user, admin
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- Monetization phase-one note:
-- Free generation yields a readable 1200-1500 character draft.
-- Each user gets one free polish within the free draft length range.
-- Paid entitlements in phase one are limited to theme_expansion and memoir_expansion.
-- This branch only defines in-app orders and entitlement activation, not real payment integration.

-- 问卷表
CREATE TABLE questionnaires (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  version INT DEFAULT 1,
  questions JSONB NOT NULL, -- 问题数组
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 回答表
CREATE TABLE answers (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  questionnaire_id INT NOT NULL REFERENCES questionnaires(id),
  answers JSONB NOT NULL, -- 回答数据
  status VARCHAR(20) DEFAULT 'draft', -- draft, submitted
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, questionnaire_id)
);

-- 对话表（对话式采集）
CREATE TABLE conversations (
  id VARCHAR(36) PRIMARY KEY, -- UUID
  user_id VARCHAR(100) NOT NULL,
  interviewer_id VARCHAR(50) NOT NULL, -- wensu, jingje, zhanglaoshi, xiaoyun
  current_node_id VARCHAR(50) NOT NULL, -- 当前问题 ID（如 t1_profile）
  history JSONB NOT NULL DEFAULT '[]', -- 对话历史
  answers_tree JSONB NOT NULL DEFAULT '{}', -- 树形答案结构
  status VARCHAR(20) DEFAULT 'active', -- active, completed, abandoned
  created_at BIGINT NOT NULL, -- 时间戳（毫秒）
  updated_at BIGINT NOT NULL, -- 时间戳（毫秒）
  completed_at BIGINT -- 完成时间戳（毫秒）
);

-- 故事表
CREATE TABLE stories (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255),
  content TEXT NOT NULL,
  summary TEXT,
  version INT DEFAULT 1,
  status VARCHAR(20) DEFAULT 'draft', -- draft, published
  ai_generated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 故事片段表
CREATE TABLE story_fragments (
  id SERIAL PRIMARY KEY,
  answer_id INT NOT NULL REFERENCES answers(id) ON DELETE CASCADE,
  theme_id VARCHAR(20) NOT NULL, -- t1, t2, ..., t16
  phase VARCHAR(20) NOT NULL, -- opening, journey, present, blessing
  content TEXT NOT NULL, -- 生成的故事片段（80-150字）
  key_elements JSONB, -- 提取的关键元素：people, places, events, emotions, values
  version INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 补充表
CREATE TABLE supplements (
  id SERIAL PRIMARY KEY,
  story_id INT NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  contributor_id INT REFERENCES users(id) ON DELETE SET NULL,
  contributor_name VARCHAR(100),
  contributor_relation VARCHAR(50), -- child, student, friend, etc
  content TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 分享表
CREATE TABLE shares (
  id SERIAL PRIMARY KEY,
  story_id INT NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  share_token VARCHAR(64) UNIQUE NOT NULL,
  share_type VARCHAR(20) DEFAULT 'view', -- view, edit
  created_by INT NOT NULL REFERENCES users(id),
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 索引

-- 用户查询
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_deleted_at ON users(deleted_at);

-- 回答查询
CREATE INDEX idx_answers_user_id ON answers(user_id);
CREATE INDEX idx_answers_questionnaire_id ON answers(questionnaire_id);
CREATE INDEX idx_answers_status ON answers(status);

-- 对话查询
CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_interviewer_id ON conversations(interviewer_id);
CREATE INDEX idx_conversations_status ON conversations(status);
CREATE INDEX idx_conversations_created_at ON conversations(created_at);

-- 故事查询
CREATE INDEX idx_stories_user_id ON stories(user_id);
CREATE INDEX idx_stories_status ON stories(status);
CREATE INDEX idx_stories_created_at ON stories(created_at);

-- 补充查询
CREATE INDEX idx_supplements_story_id ON supplements(story_id);
CREATE INDEX idx_supplements_status ON supplements(status);
CREATE INDEX idx_supplements_created_at ON supplements(created_at);

-- 分享查询
CREATE INDEX idx_shares_story_id ON shares(story_id);
CREATE INDEX idx_shares_share_token ON shares(share_token);
CREATE INDEX idx_shares_expires_at ON shares(expires_at);

-- 故事片段查询
CREATE INDEX idx_story_fragments_answer_id ON story_fragments(answer_id);
CREATE INDEX idx_story_fragments_theme_id ON story_fragments(theme_id);
CREATE INDEX idx_story_fragments_phase ON story_fragments(phase);
CREATE INDEX idx_story_fragments_created_at ON story_fragments(created_at);

-- 注释

COMMENT ON TABLE users IS '用户表';
COMMENT ON COLUMN users.phone IS '手机号，唯一标识';
COMMENT ON COLUMN users.password_hash IS '密码哈希值';
COMMENT ON COLUMN users.role IS '用户角色：user 普通用户，admin 管理员';
COMMENT ON COLUMN users.deleted_at IS '软删除时间戳';

COMMENT ON TABLE questionnaires IS '问卷表';
COMMENT ON COLUMN questionnaires.questions IS 'JSONB 格式的问题数组';
COMMENT ON COLUMN questionnaires.is_active IS '问卷是否激活';

COMMENT ON TABLE answers IS '用户回答表';
COMMENT ON COLUMN answers.answers IS 'JSONB 格式的回答数据';
COMMENT ON COLUMN answers.status IS '回答状态：draft 草稿，submitted 已提交';

COMMENT ON TABLE stories IS '故事表';
COMMENT ON COLUMN stories.content IS '故事内容';
COMMENT ON COLUMN stories.status IS '故事状态：draft 草稿，published 已发布';
COMMENT ON COLUMN stories.ai_generated IS '是否由 AI 生成';

COMMENT ON TABLE supplements IS '补充表';
COMMENT ON COLUMN supplements.contributor_relation IS '补充者与原作者的关系';
COMMENT ON COLUMN supplements.status IS '补充状态：pending 待审核，approved 已批准，rejected 已拒绝';

COMMENT ON TABLE shares IS '分享表';
COMMENT ON COLUMN shares.share_token IS '分享令牌，用于生成分享链接';
COMMENT ON COLUMN shares.share_type IS '分享类型：view 仅查看，edit 可编辑';
COMMENT ON COLUMN shares.expires_at IS '分享链接过期时间';

COMMENT ON TABLE story_fragments IS '故事片段表';
COMMENT ON COLUMN story_fragments.answer_id IS '关联的答案ID';
COMMENT ON COLUMN story_fragments.theme_id IS '对应的主题（t1-t16）';
COMMENT ON COLUMN story_fragments.phase IS '所属阶段：opening 开篇，journey 来时路，present 当下，blessing 寄语';
COMMENT ON COLUMN story_fragments.content IS '生成的故事文本（80-150字）';
COMMENT ON COLUMN story_fragments.key_elements IS '提取的关键元素：people 人物，places 地点，events 事件，emotions 情感，values 价值观';

COMMENT ON TABLE conversations IS '对话表（对话式采集）';
COMMENT ON COLUMN conversations.id IS '对话ID（UUID）';
COMMENT ON COLUMN conversations.user_id IS '用户ID';
COMMENT ON COLUMN conversations.interviewer_id IS '采访者ID：wensu 文叔，jingje 静姐，zhanglaoshi 张老师，xiaoyun 小云';
COMMENT ON COLUMN conversations.current_node_id IS '当前问题ID（t1_profile, t2_craft, ..., t16_message）';
COMMENT ON COLUMN conversations.history IS 'JSONB 格式的对话历史';
COMMENT ON COLUMN conversations.answers_tree IS 'JSONB 格式的树形答案结构，兼容旧系统';
COMMENT ON COLUMN conversations.status IS '对话状态：active 进行中，completed 已完成，abandoned 已放弃';
COMMENT ON COLUMN conversations.created_at IS '创建时间戳（毫秒）';
COMMENT ON COLUMN conversations.updated_at IS '更新时间戳（毫秒）';
COMMENT ON COLUMN conversations.completed_at IS '完成时间戳（毫秒）';

-- 初始问卷数据（完整题库定义见 frontend/src/data/question-templates.ts）
-- 问卷数据现在由前端 TypeScript 管理，此处仅为参考示例
INSERT INTO questionnaires (title, description, version, questions, is_active) VALUES (
  '非遗传承人故事采集',
  '通过 12 个主题的深度访谈，完整记录您与手艺之间的故事',
  2,
  '[
    {
      "id": "t1_craft",
      "title": "手艺门类",
      "content": "您从事的是哪一类手艺或艺术？",
      "hint": "选一个聊聊，如果做的不止一样，后面可以再补充。",
      "stageTag": "手艺门类",
      "draftImportance": "core",
      "answerMode": "single",
      "options": [
        {"label": "陶瓷 / 紫砂", "value": "ceramics", "followupQuestions": [
          {"id": "t1_ceramics_detail", "content": "具体做哪种？", "answerMode": "single", "options": [
            {"label": "青瓷", "value": "青瓷"},
            {"label": "紫砂壶", "value": "紫砂壶"},
            {"label": "其他", "value": "其他", "allowCustom": true}
          ]}
        ]},
        {"label": "木雕 / 木工", "value": "woodwork", "followupQuestions": [
          {"id": "t1_wood_detail", "content": "具体做哪种木工？", "answerMode": "single", "options": [
            {"label": "家具", "value": "家具"},
            {"label": "雕刻", "value": "雕刻"},
            {"label": "其他", "value": "其他", "allowCustom": true}
          ]},
          {"id": "t1_wood_material", "content": "用什么木料？", "answerMode": "multi", "options": [
            {"label": "红木", "value": "红木"},
            {"label": "榉木", "value": "榉木"},
            {"label": "松木", "value": "松木"}
          ]}
        ]},
        {"label": "刺绣 / 纺织", "value": "textile"},
        {"label": "书画 / 国画", "value": "painting"},
        {"label": "漆艺 / 髹漆", "value": "lacquer"},
        {"label": "金属工艺", "value": "metalwork"},
        {"label": "剪纸 / 纸艺", "value": "paper"},
        {"label": "其他", "value": "other", "allowCustom": true}
      ]
    },
    {
      "id": "t2_origin",
      "title": "手艺起源",
      "content": "您是怎么走上这条路的？",
      "hint": "每个人入行的故事都不一样，从您开始。",
      "stageTag": "手艺起源",
      "draftImportance": "core",
      "answerMode": "single",
      "options": [
        {"label": "家传，从小耳濡目染", "value": "family", "followupQuestions": [
          {"id": "t2_family_who", "content": "谁传给您的？", "answerMode": "multi", "options": [
            {"label": "爷爷/外公", "value": "grandpa"},
            {"label": "奶奶/外婆", "value": "grandma"},
            {"label": "父亲", "value": "father"},
            {"label": "母亲", "value": "mother"}
          ]}
        ]},
        {"label": "拜师学艺", "value": "apprentice"},
        {"label": "自学摸索", "value": "self"},
        {"label": "学校系统学习", "value": "school"},
        {"label": "机缘巧合", "value": "chance"},
        {"label": "其他", "value": "other", "allowCustom": true}
      ]
    }
  ]'::jsonb,
  true
);


-- Phase-one monetization schema additions
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_code VARCHAR(50) NOT NULL,
  order_no VARCHAR(64) UNIQUE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  amount_cents INT NOT NULL,
  story_id INT NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  payload_json JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  paid_at TIMESTAMP
);

CREATE TABLE user_free_benefits (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  benefit_code VARCHAR(50) NOT NULL,
  story_id INT NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_purchases (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_id INT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  product_code VARCHAR(50) NOT NULL,
  story_id INT NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  consumed_at TIMESTAMP
);

CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_story_id ON orders(story_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_product_code ON orders(product_code);
CREATE INDEX idx_user_free_benefits_user_id ON user_free_benefits(user_id);
CREATE INDEX idx_user_free_benefits_benefit_code ON user_free_benefits(benefit_code);
CREATE INDEX idx_user_purchases_user_id ON user_purchases(user_id);
CREATE INDEX idx_user_purchases_story_id ON user_purchases(story_id);
CREATE INDEX idx_user_purchases_product_code ON user_purchases(product_code);
CREATE INDEX idx_user_purchases_status ON user_purchases(status);

COMMENT ON TABLE orders IS '��ҵ��һ�ڶ�����';
COMMENT ON COLUMN orders.product_code IS '������Ʒ���ͣ�theme_expansion / memoir_expansion';
COMMENT ON COLUMN orders.status IS '����״̬��pending / paid / fulfilled / cancelled / refunded';
COMMENT ON COLUMN orders.story_id IS '�������� ID';

COMMENT ON TABLE user_free_benefits IS '���Ȩ��ʹ�ü�¼';
COMMENT ON COLUMN user_free_benefits.benefit_code IS '���Ȩ�����ͣ�free_polish';

COMMENT ON TABLE user_purchases IS '�ѹ�Ȩ���¼';
COMMENT ON COLUMN user_purchases.product_code IS '�ѹ�Ȩ�����ͣ�theme_expansion / memoir_expansion';
COMMENT ON COLUMN user_purchases.status IS 'Ȩ��״̬��active / consumed';
