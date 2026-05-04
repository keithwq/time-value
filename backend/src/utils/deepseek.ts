/**
 * DeepSeek API 客户端
 * 用于调用 DeepSeek 大语言模型生成采访者回应和下一个问题
 */

import axios, { AxiosInstance } from 'axios';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatCompletionRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
}

interface ChatCompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

class DeepSeekClient {
  private client: AxiosInstance;
  private apiKey: string;
  private baseURL: string = 'https://api.deepseek.com/v1';
  private model: string = 'deepseek-chat';

  constructor() {
    this.apiKey = process.env.DEEPSEEK_API_KEY || '';

    if (!this.apiKey) {
      throw new Error('DEEPSEEK_API_KEY environment variable is not set');
    }

    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000, // 30 秒超时
    });
  }

  /**
   * 调用 DeepSeek API 生成文本
   */
  async chat(request: ChatCompletionRequest): Promise<string> {
    try {
      const response = await this.client.post<ChatCompletionResponse>(
        '/chat/completions',
        {
          model: this.model,
          messages: request.messages,
          temperature: request.temperature || 0.7,
          max_tokens: request.max_tokens || 200,
          top_p: request.top_p || 0.95,
        }
      );

      if (response.data.choices && response.data.choices.length > 0) {
        return response.data.choices[0].message.content.trim();
      }

      throw new Error('No response from DeepSeek API');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const message = error.response?.data?.error?.message || error.message;

        if (status === 401) {
          throw new Error('DeepSeek API Key 无效或已过期');
        } else if (status === 429) {
          throw new Error('DeepSeek API 请求过于频繁，请稍后重试');
        } else if (status === 500) {
          throw new Error('DeepSeek API 服务器错误，请稍后重试');
        } else {
          throw new Error(`DeepSeek API 错误: ${message}`);
        }
      }

      throw error;
    }
  }

  /**
   * 生成采访者的回应
   */
  async generateResponse(
    systemPrompt: string,
    conversationHistory: Array<{ role: string; content: string }>,
    userMessage: string
  ): Promise<string> {
    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
      { role: 'user', content: userMessage },
    ];

    return this.chat({
      model: this.model,
      messages,
      temperature: 0.7,
      max_tokens: 200,
    });
  }

  /**
   * 生成下一个问题
   */
  async generateNextQuestion(
    systemPrompt: string,
    examples: Array<{ question: string; response: string }>,
    conversationHistory: Array<{ role: string; content: string }>,
    currentAnswer: string
  ): Promise<string> {
    // 构建 few-shot 示例
    const exampleMessages: ChatMessage[] = [];
    for (const example of examples) {
      exampleMessages.push({ role: 'user', content: example.question });
      exampleMessages.push({ role: 'assistant', content: example.response });
    }

    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      ...exampleMessages,
      ...conversationHistory.map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
      { role: 'user', content: currentAnswer },
    ];

    return this.chat({
      model: this.model,
      messages,
      temperature: 0.7,
      max_tokens: 150,
    });
  }
}

// 单例模式
let deepseekClient: DeepSeekClient | null = null;

export function getDeepSeekClient(): DeepSeekClient {
  if (!deepseekClient) {
    deepseekClient = new DeepSeekClient();
  }
  return deepseekClient;
}

export default DeepSeekClient;
