import * as https from 'https';
import * as dns from 'dns';

dns.setServers(['8.8.8.8', '8.8.4.4']);

const DEEPSEEK_API_HOST = 'api.deepseek.com';
const DEEPSEEK_API_PATH = '/chat/completions';
const DEEPSEEK_MODEL = 'deepseek-chat';

interface DeepSeekMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface DeepSeekResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export interface InterviewFeedbackInput {
  interviewerName: string;
  interviewerStyle?: string;
  question: string;
  answer: string;
  themeTitle?: string;
  hasFollowUp?: boolean;
}

export interface InterviewFeedbackResult {
  acknowledgement: string;
  suggestedFollowUp?: string;
}

function deepseekRequest(messages: DeepSeekMessage[], maxTokens = 2500): Promise<string> {
  return new Promise((resolve, reject) => {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      reject(new Error('DEEPSEEK_API_KEY is not configured'));
      return;
    }

    const body = JSON.stringify({
      model: DEEPSEEK_MODEL,
      messages,
      max_tokens: maxTokens,
      temperature: 0.8,
    });

    const options: https.RequestOptions = {
      hostname: DEEPSEEK_API_HOST,
      path: DEEPSEEK_API_PATH,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'Content-Length': Buffer.byteLength(body),
      },
      timeout: 30000,
    };

    const req = https.request(options, res => {
      let data = '';
      res.on('data', chunk => {
        data += chunk;
      });
      res.on('end', () => {
        if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
          try {
            const json = JSON.parse(data) as DeepSeekResponse;
            resolve(json.choices[0].message.content);
          } catch (e: any) {
            reject(new Error(`Failed to parse DeepSeek response: ${e.message}`));
          }
        } else {
          reject(new Error(`DeepSeek API error ${res.statusCode}: ${data.substring(0, 200)}`));
        }
      });
    });

    req.on('error', err => {
      reject(new Error(`DeepSeek API request failed: ${err.message}`));
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('DeepSeek API request timed out after 30s'));
    });

    req.write(body);
    req.end();
  });
}

export async function generateText(answersJson: string): Promise<string> {
  const answers: Record<string, any> = JSON.parse(answersJson);
  const answeredQuestions = flattenAnswerLines(answers);

  if (answeredQuestions.length === 0) {
    return '您的故事刚刚开头，等您再多说一些，我们再继续往下写。';
  }

  const answerText = answeredQuestions.join('\n');

  const messages: DeepSeekMessage[] = [
    {
      role: 'system',
      content: [
        '你是一位温和、克制的人物回忆录编辑。',
        '你的任务是把采访对象已经明确说出的内容整理成一段自然、可信的第二人称回顾。',
        '这是通用回忆录产品，不只面向某一种职业。',
        '如果内容里出现手艺、非遗、传承、师徒、代表作等信息，可以自然保留，但不要强行拔高。',
        '规则：',
        '1. 只使用用户明确提供的信息。',
        '2. 不猜测、不补设定、不替用户下结论。',
        '3. 用“您”称呼，像真人采访后做回顾一样自然。',
        '4. 文字简洁、有温度，适合给中老年用户阅读。',
      ].join('\n'),
    },
    {
      role: 'user',
      content: `请把以下回答整理成一段 120-220 字的回顾小样：\n${answerText}`,
    },
  ];

  return deepseekRequest(messages, 800);
}

export async function polishText(text: string, style: string): Promise<string> {
  const styleGuides: Record<string, string> = {
    文学风格: '语言更有画面感，但不要脱离原意',
    简洁风格: '更精炼，去掉重复表达',
    正式风格: '更稳重、克制，适合人物传记',
    亲切风格: '更温和亲近，像与家人说话',
  };

  const guide = styleGuides[style] || `按照“${style}”的语气润色`;

  const messages: DeepSeekMessage[] = [
    {
      role: 'system',
      content: [
        '你是一位人物回忆录编辑，负责在不改变事实的前提下润色文字。',
        '不要增添新情节，不要夸张，不要把普通经历写得悬浮。',
        '保留口述材料的朴素感和人的真实质地。',
      ].join('\n'),
    },
    {
      role: 'user',
      content: `请对下面这段回忆录文字做润色。要求：${guide}\n\n原文：\n${text}`,
    },
  ];

  return deepseekRequest(messages, 3000);
}

export async function expandText(
  text: string,
  entitlementType: 'theme_expansion' | 'memoir_expansion',
  style: string
): Promise<string> {
  const scopeGuide =
    entitlementType === 'theme_expansion'
      ? '围绕单一主题继续深入扩写，保持内容聚焦，不要写成完整人生总述。'
      : '扩展为更完整的人生回顾，适当拉开人生阶段感，但仍然只能使用原文已提供信息。';

  const messages: DeepSeekMessage[] = [
    {
      role: 'system',
      content: [
        '你是一位人物故事编辑，负责在不编造事实的前提下扩写内容。',
        '只能基于现有文本展开，不得补充原文没有给出的事实、人物、地点和经历。',
        '扩写后的文字要更完整，但仍要真实、克制、可读。',
      ].join('\n'),
    },
    {
      role: 'user',
      content: `请扩写下面的故事。要求：${scopeGuide} 同时保持“${style}”语气。\n\n原文：\n${text}`,
    },
  ];

  return deepseekRequest(messages, 3500);
}

export async function generateStoryFragment(
  themeId: string,
  currentAnswer: Record<string, any>,
  previousFragments: string[],
  relatedAnswers: Record<string, any>
): Promise<string> {
  const answerText = flattenAnswerLines(currentAnswer).join('\n');
  const relatedText = flattenAnswerLines(relatedAnswers).join('\n');
  const previousText = previousFragments.slice(-3).join('\n');

  const messages: DeepSeekMessage[] = [
    {
      role: 'system',
      content: [
        '你是一位擅长口述史和回忆录采写的编辑。',
        '你的任务是根据当前这个主问题的回答，写出一段 80-160 字的故事片段。',
        '产品定位是通用回忆录，首批用户里可能包含非遗传承人，但不要把每个人都写成手艺人。',
        '写作要求：',
        '1. 用“您”来称呼对方。',
        '2. 优先抓住具体处境、选择、感受或关系，不写空话。',
        '3. 只依据已给信息，不补剧情。',
        '4. 语气像真人采访后的即时整理，温和、朴实、可信。',
        '5. 如果当前回答偏保留，就写得更克制，不要强挖。',
      ].join('\n'),
    },
    {
      role: 'user',
      content: [
        `当前主问题：${themeId}`,
        answerText ? `当前回答：\n${answerText}` : '当前回答较少，请尽量克制整理。',
        relatedText ? `相关前文回答：\n${relatedText}` : '',
        previousText ? `此前已生成片段（供语气衔接参考）：\n${previousText}` : '',
        '请据此写出一段故事片段。',
      ]
        .filter(Boolean)
        .join('\n\n'),
    },
  ];

  return deepseekRequest(messages, 500);
}

export async function generateStageSample(
  items: Array<{ title: string; text: string }>,
  interviewerName?: string
): Promise<string> {
  const compactItems = items
    .map(item => ({
      title: String(item.title || '').trim().slice(0, 40),
      text: String(item.text || '').trim().slice(0, 180),
    }))
    .filter(item => item.title && item.text)
    .slice(0, 8);

  if (compactItems.length === 0) {
    return '您的故事刚刚开头。等您再多说一点，我就能先替您写出一小段，让您看看这些经历会怎样慢慢成文。';
  }

  const answerText = compactItems
    .map((item, index) => `${index + 1}. ${item.title}：${item.text}`)
    .join('\n');

  const messages: DeepSeekMessage[] = [
    {
      role: 'system',
      content: [
        '你是一位真正懂得留住用户的回忆录采访编辑。',
        '这个产品的核心不是填表，而是让老人看见：自己刚才说的几句话，已经能变成一段像样的人生文字。',
        '产品定位是通用回忆录，当前更侧重职业/事业经历，但不能只写职业，也不能只写非遗。',
        '你的任务是根据用户已经回答的内容，生成一段“阶段性成果小样”。',
        '写作目标：让用户觉得“这说的是我”，并愿意继续往下讲，或离开后愿意回来接着讲。',
        '规则：',
        '1. 只使用用户明确提供的信息，不编造姓名、地点、职业、亲人关系和情节。',
        '2. 用户没有说过的具体名词一律不能写。例如只说“苏州”，不能自动写园林、小巷、评弹；只说“退休”，不能自动写工作、单位、子女。',
        '3. 不要把姓名改成称谓。用户说“李亮”，就只能写“李亮”或“您”，不能写“李叔、李老师、老人家”。',
        '4. 不要加入用户没说过的外部意象，例如晨光、市井、烟火、老街、院子、单位、孩子。',
        '5. 不要写成总结报告，不要说“根据您的回答”。',
        '6. 不要用引号包装成范文，不要分段标题，直接输出一段正文。',
        '7. 用“您”称呼，像采访者刚帮对方写出的一小段回忆录。',
        '8. 80-130 字，短、暖、具体，有一点成文感，但不要夸张。',
        '9. 如果信息还少，就承认只是开头，把吸引力放在“后面还有很多值得继续讲”，不要靠编细节制造画面。',
        '10. 最后自然留一个温和钩子，鼓励继续说，不要制造压力。',
      ].join('\n'),
    },
    {
      role: 'user',
      content: [
        interviewerName ? `当前采访人：${interviewerName}` : '',
        '用户目前已经聊出的内容：',
        answerText,
        '请生成一段阶段性成果小样。',
      ]
        .filter(Boolean)
        .join('\n\n'),
    },
  ];

  return deepseekRequest(messages, 700);
}

export async function generateInterviewFeedback(
  input: InterviewFeedbackInput
): Promise<InterviewFeedbackResult> {
  const answer = String(input.answer || '').trim();

  if (!answer) {
    return {
      acknowledgement: '这段我先替您轻轻记下，您想到哪儿再往下说就行。',
    };
  }

  const fallback = {
    acknowledgement: input.hasFollowUp
      ? '这一点我先替您记下，我们顺着刚才这层再慢慢往下问。'
      : '这一段我先替您收住，后面我们接着往下讲。',
  };

  try {
    const messages: DeepSeekMessage[] = [
      {
        role: 'system',
        content: [
          '你是一位温和、克制、善于倾听的人物采访者助理。',
          '你不负责决定正式追问路径，只负责在用户回答之后，生成一小段自然的采访者回应。',
          '回应的目标是：被理解、被接住、愿意继续讲。',
          '规则：',
          '1. 只基于用户当前这一轮明确说出的内容回应。',
          '2. 不补事实，不擅自总结人生结论，不夸张拔高。',
          '3. 语气自然、口语化、尊重，适合中老年用户。',
          '4. acknowledgement 用 1-2 句，20-60 字。',
          '5. suggestedFollowUp 只给一句“可选建议追问”，不能替代正式问题路径。',
          '6. 如果当前已经要进入静态追问，就 suggestedFollowUp 更短、更轻。',
          '7. 输出 JSON，键为 acknowledgement 和 suggestedFollowUp。',
        ].join('\n'),
      },
      {
        role: 'user',
        content: [
          `采访者：${input.interviewerName}`,
          input.interviewerStyle ? `采访风格：${input.interviewerStyle}` : '',
          input.themeTitle ? `当前主题：${input.themeTitle}` : '',
          `当前问题：${input.question}`,
          `用户回答：${answer}`,
          `当前轮次后是否还有静态追问：${input.hasFollowUp ? '是' : '否'}`,
          '请返回 JSON。',
        ]
          .filter(Boolean)
          .join('\n'),
      },
    ];

    const raw = await deepseekRequest(messages, 300);
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned) as InterviewFeedbackResult;

    return {
      acknowledgement:
        typeof parsed.acknowledgement === 'string' && parsed.acknowledgement.trim()
          ? parsed.acknowledgement.trim()
          : fallback.acknowledgement,
      suggestedFollowUp:
        typeof parsed.suggestedFollowUp === 'string' && parsed.suggestedFollowUp.trim()
          ? parsed.suggestedFollowUp.trim()
          : undefined,
    };
  } catch (_error) {
    return fallback;
  }
}

function flattenAnswerLines(input: any, prefix = ''): string[] {
  const lines: string[] = [];

  function visit(node: any, path: string): void {
    if (node == null) {
      return;
    }

    if (typeof node === 'string') {
      const value = node.trim();
      if (value) {
        lines.push(path ? `${path}: ${value}` : value);
      }
      return;
    }

    if (Array.isArray(node)) {
      node.forEach(item => visit(item, path));
      return;
    }

    if (typeof node !== 'object') {
      return;
    }

    const selectedValues = Array.isArray(node.selectedValues)
      ? node.selectedValues
      : Array.isArray(node.selectedOptions)
        ? node.selectedOptions
        : [];

    if (selectedValues.length > 0) {
      lines.push(path ? `${path}: ${selectedValues.join('、')}` : selectedValues.join('、'));
    }

    for (const key of ['customValue', 'textDetail']) {
      const value = node[key];
      if (typeof value === 'string' && value.trim()) {
        lines.push(path ? `${path}: ${value.trim()}` : value.trim());
      }
    }

    if (node.customValueMap && typeof node.customValueMap === 'object') {
      for (const value of Object.values(node.customValueMap)) {
        if (typeof value === 'string' && value.trim()) {
          lines.push(path ? `${path}: ${value.trim()}` : value.trim());
        }
      }
    }

    const nested = node.nestedAnswers || node.children;
    if (nested && typeof nested === 'object') {
      for (const [key, child] of Object.entries(nested)) {
        const nextPath = path ? `${path} > ${key}` : key;
        visit(child, nextPath);
      }
    }
  }

  visit(input, prefix);
  return [...new Set(lines.map(line => line.trim()).filter(Boolean))];
}
