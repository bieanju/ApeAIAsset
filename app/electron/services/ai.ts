import { getSqlite } from './database'
import { AppError, ErrorCode } from '../ipc/errors'
import { safeStorage } from 'electron'
import crypto from 'node:crypto'
import path from 'node:path'
import fs from 'node:fs'
import { app } from 'electron'

interface AIModelRow {
  id: string
  name: string
  type: string
  imageApiType?: string
  maxTokens: number
}

interface ProviderRow {
  id: string
  name: string
  api_base: string
  api_key: string
  models: string
  enabled: number
  is_builtin: number
  is_default: number
  default_model: string | null
  created_at: string
  updated_at: string
}

interface ConversationRow {
  id: string
  title: string
  type: string
  context_type: string | null
  context_id: string | null
  provider_id: string | null
  model_id: string | null
  created_at: string
  updated_at: string
}

interface MessageRow {
  id: string
  conversation_id: string
  role: string
  content: string
  tokens: number | null
  created_at: string
}

function isValidApiKey(key: string): boolean {
  if (!key || key.length < 8) return false
  return /^[\x20-\x7E]+$/.test(key)
}

function encryptApiKey(key: string): string {
  if (!key) return ''
  if (safeStorage.isEncryptionAvailable()) {
    const encrypted = safeStorage.encryptString(key).toString('base64')
    return 'ENC:' + encrypted
  }
  return key
}

function decryptApiKey(encrypted: string): string {
  if (!encrypted) return ''

  if (encrypted.startsWith('ENC:')) {
    if (safeStorage.isEncryptionAvailable()) {
      try {
        const buffer = Buffer.from(encrypted.slice(4), 'base64')
        const decrypted = safeStorage.decryptString(buffer)
        if (isValidApiKey(decrypted)) return decrypted
        console.warn('[AI] API Key 解密结果无效 (ENC format)')
        return ''
      } catch {
        console.warn('[AI] API Key 解密失败 (ENC format)')
        return ''
      }
    }
    console.warn('[AI] safeStorage 不可用，无法解密 ENC 格式 key')
    return ''
  }

  if (safeStorage.isEncryptionAvailable()) {
    try {
      const buffer = Buffer.from(encrypted, 'base64')
      const decrypted = safeStorage.decryptString(buffer)
      if (isValidApiKey(decrypted)) return decrypted
    } catch {
      // 解密失败
    }
    console.warn('[AI] API Key 解密失败或结果无效 (旧格式)')
    return ''
  }

  if (isValidApiKey(encrypted)) return encrypted
  return ''
}

function rowToProvider(row: ProviderRow) {
  let models: AIModelRow[] = []
  try {
    models = JSON.parse(row.models)
  } catch {
    models = []
  }
  return {
    id: row.id,
    name: row.name,
    apiBase: row.api_base,
    apiKey: row.api_key ? '••••••••' : '',
    enabled: row.enabled === 1,
    isBuiltin: row.is_builtin === 1,
    isDefault: row.is_default === 1,
    defaultModel: row.default_model,
    models,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function generateId(): string {
  return crypto.randomUUID()
}

// ==================== Provider CRUD ====================

export function listProviders() {
  const db = getSqlite()
  const rows = db.prepare('SELECT * FROM ai_providers ORDER BY is_builtin DESC, created_at ASC').all() as ProviderRow[]
  return rows.map(rowToProvider)
}

export function getProviderById(id: string) {
  const db = getSqlite()
  const row = db.prepare('SELECT * FROM ai_providers WHERE id = ?').get(id) as ProviderRow | undefined
  if (!row) throw new AppError('服务商不存在', ErrorCode.NOT_FOUND)
  return rowToProvider(row)
}

export function getProviderRaw(id: string): ProviderRow | undefined {
  const db = getSqlite()
  return db.prepare('SELECT * FROM ai_providers WHERE id = ?').get(id) as ProviderRow | undefined
}

export function createProvider(data: {
  name: string
  apiBase: string
  apiKey: string
  models: AIModelRow[]
  defaultModel?: string
}) {
  const db = getSqlite()
  const id = generateId()
  const now = new Date().toISOString()
  const encryptedKey = encryptApiKey(data.apiKey)

  db.prepare(
    'INSERT INTO ai_providers (id, name, api_base, api_key, models, enabled, is_builtin, is_default, default_model, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, 0, 0, ?, ?, ?)'
  ).run(id, data.name, data.apiBase, encryptedKey, JSON.stringify(data.models), data.defaultModel || null, now, now)

  return getProviderById(id)
}

export function updateProvider(id: string, data: {
  name?: string
  apiBase?: string
  apiKey?: string
  models?: AIModelRow[]
  enabled?: boolean
  defaultModel?: string | null
}) {
  const db = getSqlite()
  const now = new Date().toISOString()
  const sets: string[] = []
  const values: any[] = []

  if (data.name !== undefined) { sets.push('name = ?'); values.push(data.name) }
  if (data.apiBase !== undefined) { sets.push('api_base = ?'); values.push(data.apiBase) }
  if (data.apiKey !== undefined && data.apiKey !== '') { sets.push('api_key = ?'); values.push(encryptApiKey(data.apiKey)) }
  if (data.models !== undefined) { sets.push('models = ?'); values.push(JSON.stringify(data.models)) }
  if (data.enabled !== undefined) { sets.push('enabled = ?'); values.push(data.enabled ? 1 : 0) }
  if (data.defaultModel !== undefined) { sets.push('default_model = ?'); values.push(data.defaultModel) }

  sets.push('updated_at = ?')
  values.push(now)
  values.push(id)

  db.prepare(`UPDATE ai_providers SET ${sets.join(', ')} WHERE id = ?`).run(...values)

  return getProviderById(id)
}

export function deleteProvider(id: string) {
  const db = getSqlite()
  const provider = getProviderRaw(id)
  if (provider?.is_builtin) throw new AppError('内置服务商不可删除', ErrorCode.BUSINESS_ERROR)
  db.prepare('DELETE FROM ai_providers WHERE id = ?').run(id)
}

export function setDefaultProvider(id: string) {
  const db = getSqlite()
  const now = new Date().toISOString()
  db.prepare('UPDATE ai_providers SET is_default = 0, updated_at = ?').run(now)
  db.prepare('UPDATE ai_providers SET is_default = 1, updated_at = ? WHERE id = ?').run(now, id)
}

// ==================== 连接测试 ====================

export async function testConnection(id: string): Promise<{ success: boolean; message: string }> {
  const provider = getProviderRaw(id)
  if (!provider) return { success: false, message: '服务商不存在' }

  const apiKey = decryptApiKey(provider.api_key)
  if (!apiKey) return { success: false, message: 'API Key 未配置' }

  try {
    const models = JSON.parse(provider.models) as AIModelRow[]
    const modelId = provider.default_model || models[0]?.id
    if (!modelId) return { success: false, message: '没有可用的模型' }

    await callChatAPI(provider.api_base, apiKey, modelId, [
      { role: 'user', content: 'Hi' }
    ], { maxTokens: 10 })

    return { success: true, message: `连接成功，模型: ${modelId}` }
  } catch (error: any) {
    return { success: false, message: error.message || '连接失败' }
  }
}

// ==================== AI API 调用 ====================

function resolveApiUrl(apiBase: string, path: string): string {
  const base = apiBase.replace(/\/+$/, '')
  return base + (path.startsWith('/') ? path : '/' + path)
}

function getChatPath(apiBase: string): string {
  return apiBase.includes('volces.com') ? '/chat/completions' : '/v1/chat/completions'
}

interface ChatOptions {
  maxTokens?: number
  temperature?: number
  stream?: boolean
  onChunk?: (chunk: string) => void
}

async function callChatAPI(
  apiBase: string,
  apiKey: string,
  model: string,
  messages: Array<{ role: string; content: string }>,
  options: ChatOptions = {}
): Promise<{ content: string; usage: { promptTokens: number; completionTokens: number } }> {
  const url = resolveApiUrl(apiBase, getChatPath(apiBase))
  const body: any = {
    model,
    messages,
    max_tokens: options.maxTokens || 4096,
    temperature: options.temperature ?? 0.7,
    stream: false,
  }
  console.log(url, body)
  const response = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  })

  if (!response.ok) {
    const errorText = await response.text().catch(() => '')
    throw new AppError(`API 请求失败 (${response.status}): ${errorText || response.statusText}`, ErrorCode.NETWORK_ERROR)
  }

  const data = await response.json()

  return {
    content: data.choices?.[0]?.message?.content || '',
    usage: {
      promptTokens: data.usage?.prompt_tokens || 0,
      completionTokens: data.usage?.completion_tokens || 0,
    },
  }
}

function callChatAPIStream(
  apiBase: string,
  apiKey: string,
  model: string,
  messages: Array<{ role: string; content: string }>,
  options: ChatOptions = {}
): { promise: Promise<{ content: string; usage: { promptTokens: number; completionTokens: number } }>; abort: () => void } {
  const url = resolveApiUrl(apiBase, getChatPath(apiBase))
  const controller = new AbortController()

  let fullContent = ''
  let usageData = { promptTokens: 0, completionTokens: 0 }

  const promise = (async () => {
    const body: any = {
      model,
      messages,
      max_tokens: options.maxTokens || 4096,
      temperature: options.temperature ?? 0.7,
      stream: true,
    }

    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
    if (!response.ok) {
      const errorText = await response.text().catch(() => '')
      throw new AppError(`API 请求失败 (${response.status}): ${errorText || response.statusText}`, ErrorCode.NETWORK_ERROR)
    }

    if (!response.body) {
      throw new AppError('响应体为空', ErrorCode.NETWORK_ERROR)
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || trimmed === 'data: [DONE]') continue
        if (!trimmed.startsWith('data: ')) continue

        try {
          const json = JSON.parse(trimmed.slice(6))
          const delta = json.choices?.[0]?.delta?.content
          if (delta) {
            fullContent += delta
            options.onChunk?.(delta)
          }
          if (json.usage) {
            usageData = {
              promptTokens: json.usage.prompt_tokens || 0,
              completionTokens: json.usage.completion_tokens || 0,
            }
          }
        } catch {
          // skip malformed chunks
        }
      }
    }

    return { content: fullContent, usage: usageData }
  })()

  return {
    promise,
    abort: () => controller.abort(),
  }
}

// ==================== AI 快捷操作 ====================

function getDefaultProvider(): ProviderRow {
  const db = getSqlite()
  const row = db.prepare('SELECT * FROM ai_providers WHERE is_default = 1 AND enabled = 1 LIMIT 1').get() as ProviderRow | undefined
    || db.prepare('SELECT * FROM ai_providers WHERE enabled = 1 LIMIT 1').get() as ProviderRow | undefined
  if (!row) throw new AppError('没有可用的AI服务商，请在设置中配置', ErrorCode.BUSINESS_ERROR)
  return row
}

function getProviderForUse(id?: string): { provider: ProviderRow; apiKey: string; model: string } {
  const provider = id ? getProviderRaw(id) : getDefaultProvider()
  if (!provider) throw new AppError('服务商不存在', ErrorCode.NOT_FOUND)
  if (!provider.enabled) throw new AppError('服务商未启用', ErrorCode.BUSINESS_ERROR)

  const apiKey = decryptApiKey(provider.api_key)
  if (!apiKey) throw new AppError('API Key 未配置', ErrorCode.VALIDATION_ERROR)

  const models = JSON.parse(provider.models) as AIModelRow[]
  const model = provider.default_model || models[0]?.id
  if (!model) throw new AppError('没有可用的模型', ErrorCode.BUSINESS_ERROR)

  return { provider, apiKey, model }
}

export async function chatSend(params: {
  providerId?: string
  modelId?: string
  messages: Array<{ role: string; content: string }>
  stream?: boolean
  onChunk?: (chunk: string) => void
}): Promise<{ content: string; model: string; usage: { promptTokens: number; completionTokens: number } }> {
  const { provider, apiKey, model: defaultModel } = getProviderForUse(params.providerId)
  const model = params.modelId || defaultModel

  if (params.stream) {
    const streamResult = callChatAPIStream(provider.api_base, apiKey, model, params.messages, {
      onChunk: params.onChunk,
    })
    const result = await streamResult.promise
    return { content: result.content, model, usage: result.usage }
  }

  const result = await callChatAPI(provider.api_base, apiKey, model, params.messages)
  return { content: result.content, model, usage: result.usage }
}

export function chatSendStream(params: {
  providerId?: string
  modelId?: string
  messages: Array<{ role: string; content: string }>
  onChunk: (chunk: string) => void
}): { promise: Promise<{ content: string; model: string; usage: { promptTokens: number; completionTokens: number } }>; abort: () => void } {
  const { provider, apiKey, model: defaultModel } = getProviderForUse(params.providerId)
  const model = params.modelId || defaultModel

  const { promise, abort } = callChatAPIStream(provider.api_base, apiKey, model, params.messages, {
    onChunk: params.onChunk,
  })

  return {
    promise: promise.then(result => ({ content: result.content, model, usage: result.usage })),
    abort,
  }
}

// ==================== Prompt 模板 ====================

const PROMPT_TEMPLATES = {
  optimize: (content: string, contentType?: string) => [
    {
      role: 'system' as const,
      content: `你是一个专业的AI提示词工程师。请分析用户提供的提示词并给出优化版本。

要求：
1. 保持原始意图不变
2. 增加细节描述（光影、构图、风格、氛围等）
3. 使用更精准的专业术语
4. 优化提示词结构，使AI模型更容易理解
5. 给出优化说明，解释每处修改的原因

请按以下格式输出：
## 优化说明
（列出主要优化点）

## 优化后提示词
（输出完整的优化后提示词）`,
    },
    {
      role: 'user' as const,
      content: `请优化以下${contentType ? contentType === 'video' ? 'AI视频' : contentType === 'image' ? 'AI生图' : contentType === 'music' ? 'AI音乐' : contentType === 'novel' ? 'AI小说' : '' : ''}提示词：\n\n${content}`,
    },
  ],

  translate: (content: string, from: string, to: string) => [
    {
      role: 'system' as const,
      content: `你是一个专业的AI提示词翻译专家。请将提示词从${from}翻译为${to}。

要求：
1. 翻译要准确传达原始含义
2. 保留提示词中的专业术语和参数
3. 如果目标语言是英文，使用逗号分隔关键词
4. 如果目标语言是中文，保持语句通顺自然
5. 不要翻译模型参数（如seed、steps等数字参数）

直接输出翻译结果，不要添加额外说明。`,
    },
    {
      role: 'user' as const,
      content: content,
    },
  ],

  expand: (content: string) => [
    {
      role: 'system' as const,
      content: `你是一个专业的AI提示词扩写专家。请基于用户提供的简短描述，扩写为完整、详细的提示词。

要求：
1. 保持原始意图和核心要素
2. 增加风格、光影、构图、氛围等细节描述
3. 添加质量增强词（如masterpiece, best quality等）
4. 使提示词结构清晰、层次分明
5. 扩写后的提示词应能直接用于AI生成

直接输出扩写后的提示词。`,
    },
    {
      role: 'user' as const,
      content: `请扩写以下提示词：\n\n${content}`,
    },
  ],

  shrink: (content: string) => [
    {
      role: 'system' as const,
      content: `你是一个专业的AI提示词精简专家。请精简用户提供的冗长提示词，保留核心要素。

要求：
1. 保留最核心的描述和关键要素
2. 删除冗余和重复的描述
3. 使用更精准的词汇替代长句
4. 确保精简后的提示词仍能产生相似效果
5. 优先保留对生成结果影响最大的关键词

直接输出精简后的提示词。`,
    },
    {
      role: 'user' as const,
      content: `请精简以下提示词：\n\n${content}`,
    },
  ],

  suggestTags: (content: string, existingTags?: string[]) => [
    {
      role: 'system' as const,
      content: `根据提示词内容，推荐5个最合适的标签。

要求：
1. 标签应涵盖：主题、风格、情绪、技术特征
2. 每个标签2-4个字，简洁精准
3. 避免过于宽泛的标签（如"好的"、"AI"）
${existingTags?.length ? `4. 已有标签：${existingTags.join('、')}（不要重复推荐）` : ''}

请直接输出标签列表，每行一个，不要编号和额外说明。`,
    },
    {
      role: 'user' as const,
      content: content,
    },
  ],
}

export async function optimizePrompt(content: string, contentType?: string, providerId?: string) {
  const messages = PROMPT_TEMPLATES.optimize(content, contentType)
  return chatSend({ providerId, messages })
}

export async function translatePrompt(content: string, from: string, to: string, providerId?: string) {
  const messages = PROMPT_TEMPLATES.translate(content, from, to)
  return chatSend({ providerId, messages })
}

export async function expandPrompt(content: string, providerId?: string) {
  const messages = PROMPT_TEMPLATES.expand(content)
  return chatSend({ providerId, messages })
}

export async function shrinkPrompt(content: string, providerId?: string) {
  const messages = PROMPT_TEMPLATES.shrink(content)
  return chatSend({ providerId, messages })
}

export async function suggestTags(content: string, existingTags?: string[], providerId?: string) {
  const messages = PROMPT_TEMPLATES.suggestTags(content, existingTags)
  const result = await chatSend({ providerId, messages })
  return result.content.split('\n').map(t => t.trim()).filter(Boolean)
}

// ==================== 对话管理 ====================

export function listConversations() {
  const db = getSqlite()
  const rows = db.prepare('SELECT * FROM ai_conversations ORDER BY updated_at DESC').all() as ConversationRow[]
  return rows.map(row => ({
    id: row.id,
    title: row.title,
    type: row.type,
    contextType: row.context_type,
    contextId: row.context_id,
    providerId: row.provider_id,
    modelId: row.model_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }))
}

export function getConversation(id: string) {
  const db = getSqlite()
  const conv = db.prepare('SELECT * FROM ai_conversations WHERE id = ?').get(id) as ConversationRow | undefined
  if (!conv) throw new AppError('对话不存在', ErrorCode.NOT_FOUND)

  const msgs = db.prepare('SELECT * FROM ai_messages WHERE conversation_id = ? ORDER BY created_at ASC').all(id) as MessageRow[]

  return {
    id: conv.id,
    title: conv.title,
    type: conv.type,
    contextType: conv.context_type,
    contextId: conv.context_id,
    providerId: conv.provider_id,
    modelId: conv.model_id,
    createdAt: conv.created_at,
    updatedAt: conv.updated_at,
    messages: msgs.map(m => ({
      id: m.id,
      conversationId: m.conversation_id,
      role: m.role,
      content: m.content,
      tokens: m.tokens,
      createdAt: m.created_at,
    })),
  }
}

export function createConversation(data: {
  title: string
  type?: string
  contextType?: string
  contextId?: string
  providerId?: string
  modelId?: string
}) {
  const db = getSqlite()
  const id = generateId()
  const now = new Date().toISOString()

  db.prepare(
    'INSERT INTO ai_conversations (id, title, type, context_type, context_id, provider_id, model_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, data.title, data.type || 'chat', data.contextType || null, data.contextId || null, data.providerId || null, data.modelId || null, now, now)

  return getConversation(id)
}

export function deleteConversation(id: string) {
  const db = getSqlite()
  db.prepare('DELETE FROM ai_messages WHERE conversation_id = ?').run(id)
  db.prepare('DELETE FROM ai_conversations WHERE id = ?').run(id)
}

export function addMessage(data: {
  conversationId: string
  role: string
  content: string
  tokens?: number
}) {
  const db = getSqlite()
  const id = generateId()
  const now = new Date().toISOString()

  db.prepare(
    'INSERT INTO ai_messages (id, conversation_id, role, content, tokens, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, data.conversationId, data.role, data.content, data.tokens || null, now)

  db.prepare('UPDATE ai_conversations SET updated_at = ? WHERE id = ?').run(now, data.conversationId)

  return {
    id,
    conversationId: data.conversationId,
    role: data.role,
    content: data.content,
    tokens: data.tokens || null,
    createdAt: now,
  }
}

// ==================== 流式对话（IPC事件推送） ====================

let currentAbortController: (() => void) | null = null

export function stopGeneration() {
  if (currentAbortController) {
    currentAbortController()
    currentAbortController = null
  }
}

export function chatSendStreamToRenderer(
  sender: Electron.WebContents,
  params: {
    providerId?: string
    modelId?: string
    messages: Array<{ role: string; content: string }>
    conversationId?: string
  }
) {
  const { provider, apiKey, model: defaultModel } = getProviderForUse(params.providerId)
  const model = params.modelId || defaultModel

  const { promise, abort } = callChatAPIStream(provider.api_base, apiKey, model, params.messages, {
    onChunk: (chunk) => {
      sender.send('ai:stream-chunk', chunk)
    },
  })

  currentAbortController = abort

  promise
    .then((result) => {
      sender.send('ai:stream-done', { content: result.content, model, usage: result.usage })

      if (params.conversationId) {
        addMessage({
          conversationId: params.conversationId,
          role: 'assistant',
          content: result.content,
          tokens: result.usage.completionTokens,
        })
      }
    })
    .catch((error) => {
      if (error.name === 'AbortError') {
        sender.send('ai:stream-done', { content: '', model, usage: { promptTokens: 0, completionTokens: 0 }, aborted: true })
      } else {
        sender.send('ai:stream-error', error.message || '生成失败')
      }
    })
    .finally(() => {
      currentAbortController = null
    })
}

// ==================== 图像生成 ====================

function detectImageApiType(modelInfo: AIModelRow | undefined, provider: ProviderRow): string {
  if (modelInfo?.imageApiType) return modelInfo.imageApiType
  if (provider.api_base.includes('volces.com')) return 'chat_completions'
  return 'openai_images'
}

export async function generateImage(params: {
  providerId?: string
  modelId?: string
  prompt: string
  negativePrompt?: string
  size?: string
  style?: string
  quality?: string
}): Promise<{ imageUrl: string; usage: { tokens?: number } }> {
  const { provider, apiKey, model: defaultModel } = getProviderForUse(params.providerId)
  const model = params.modelId || defaultModel

  const models = JSON.parse(provider.models) as AIModelRow[]
  const modelInfo = models.find(m => m.id === model)
  const modelType = modelInfo?.type || 'chat'

  if (modelType !== 'image_generation') {
    const imageGenModels = models.filter(m => m.type === 'image_generation')
    const availableModels = imageGenModels.map(m => `${m.name}(${m.id})`).join('、') || '无'
    throw new AppError(`当前模型 "${modelInfo?.name || model}" 不是图片生成模型（需要 image_generation 类型），无法生成图片。请在AI助手的图片生成模式下选择生图类型的模型。当前服务商可用生图模型：${availableModels}`, ErrorCode.VALIDATION_ERROR)
  }

  const imageApiType = detectImageApiType(modelInfo, provider)

  if (imageApiType === 'chat_completions') {
    return generateImageViaChat(provider.api_base, apiKey, model, params)
  }

  return generateImageViaOpenAI(provider.api_base, apiKey, model, params)
}

async function generateImageViaOpenAI(
  apiBase: string,
  apiKey: string,
  model: string,
  params: {
    prompt: string
    negativePrompt?: string
    size?: string
    style?: string
    quality?: string
  }
): Promise<{ imageUrl: string; usage: { tokens?: number } }> {
  const size = params.size || '1024x1024'
  const quality = params.quality || 'standard'
  const style = params.style || 'vivid'
  const watermark = false
  // const apiUrl = resolveApiUrl(apiBase, '/v1/images/generations')
  const apiUrl = resolveApiUrl(apiBase, '/images/generations')

  const body: any = {
    model,
    prompt: params.prompt,
    n: 1,
    size,
    quality,
    style,
    watermark
  }

  if (params.negativePrompt) {
    body.negative_prompt = params.negativePrompt
  }

  const response = await fetch(apiUrl.toString(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120000),
  })

  if (!response.ok) {
    const errorText = await response.text().catch(() => '')
    if (response.status === 404) {
      throw new AppError('图片生成API端点不存在。请确认该服务商支持 OpenAI 兼容的图片生成 API（/v1/images/generations）。如需使用 Chat 接口生成图片，请在模型配置中将 API 模式设为 Chat。', ErrorCode.BUSINESS_ERROR)
    }
    throw new AppError(`图像生成失败 (${response.status}): ${errorText || response.statusText}`, ErrorCode.BUSINESS_ERROR)
  }

  const data = await response.json()
  const imageUrlOrData = data.data?.[0]?.url || data.data?.[0]?.b64_json

  if (!imageUrlOrData) {
    throw new AppError('图像生成失败：未返回图片数据', ErrorCode.BUSINESS_ERROR)
  }

  let localPath: string
  if (imageUrlOrData.startsWith('http')) {
    localPath = await downloadImage(imageUrlOrData)
  } else {
    localPath = await saveBase64Image(imageUrlOrData)
  }

  return {
    imageUrl: localPath,
    usage: {
      tokens: data.usage?.total_tokens,
    },
  }
}

async function generateImageViaChat(
  apiBase: string,
  apiKey: string,
  model: string,
  params: {
    prompt: string
    negativePrompt?: string
  }
): Promise<{ imageUrl: string; usage: { tokens?: number } }> {
  const messages: Array<{ role: string; content: string }> = [
    {
      role: 'user',
      content: params.negativePrompt
        ? `请生成一张图片：${params.prompt}\n\n不要包含以下内容：${params.negativePrompt}`
        : params.prompt,
    },
  ]

  const result = await callChatAPI(apiBase, apiKey, model, messages, { maxTokens: 4096 })

  const content = result.content
  let imageUrlOrData = ''

  const urlMatch = content.match(/https?:\/\/[^\s\)"\]\>]+/)
  if (urlMatch) {
    imageUrlOrData = urlMatch[0]
  }

  if (!imageUrlOrData) {
    const base64Match = content.match(/data:image\/[a-zA-Z]+;base64,([A-Za-z0-9+/=]+)/)
    if (base64Match) {
      imageUrlOrData = base64Match[1]
    }
  }

  if (!imageUrlOrData) {
    throw new AppError('图像生成失败：AI 响应中未找到图片 URL 或数据', ErrorCode.BUSINESS_ERROR)
  }

  let localPath: string
  if (imageUrlOrData.startsWith('http')) {
    localPath = await downloadImage(imageUrlOrData)
  } else {
    localPath = await saveBase64Image(imageUrlOrData)
  }

  return {
    imageUrl: localPath,
    usage: {
      tokens: result.usage.promptTokens + result.usage.completionTokens,
    },
  }
}

async function downloadImage(url: string): Promise<string> {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw new AppError(`下载图片失败: ${response.statusText}`, ErrorCode.NETWORK_ERROR)

  const buffer = Buffer.from(await response.arrayBuffer())
  return saveImageBuffer(buffer, 'png')
}

async function saveBase64Image(base64: string): Promise<string> {
  const buffer = Buffer.from(base64, 'base64')
  return saveImageBuffer(buffer, 'png')
}

function saveImageBuffer(buffer: Buffer, ext: string): string {
  const tempDir = path.join(app.getPath('userData'), 'temp-images')
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true })
  }

  const filename = `img-${Date.now()}-${crypto.randomUUID()}.${ext}`
  const filepath = path.join(tempDir, filename)
  fs.writeFileSync(filepath, buffer)

  return filepath
}
