import Database from 'better-sqlite3-multiple-ciphers'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import path from 'node:path'
import { app } from 'electron'
import fs from 'node:fs'
import { ensureStoragePathExists } from './settings'
import * as schema from '../schema'

type BetterSQLite3Database = Database.Database

let dbInstance: ReturnType<typeof drizzle> | null = null
let sqliteInstance: BetterSQLite3Database | null = null

function resolveDbPath(): string {
  const userDataPath = app.getPath('userData')
  return path.join(userDataPath, 'ai-asset-manager.db')
}

export function getDbPath(): string {
  return resolveDbPath()
}

function ensureDataDir(): void {
  const userDataPath = app.getPath('userData')
  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true })
  }
  // 不调用 ensureStoragePathExists，避免递归调用
  // ensureStoragePathExists()
}

export function initDatabase(): ReturnType<typeof drizzle> {
  if (dbInstance) return dbInstance

  try {
    const dbDir = path.dirname(resolveDbPath())

    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true })
    }

    const dbPath = resolveDbPath()
    ensureDataDir()

    sqliteInstance = new Database(dbPath)

    try {
      sqliteInstance.pragma("key='ApeAi@2026$SecureKey!'")
      sqliteInstance.pragma('journal_mode = WAL')
    } catch {
      sqliteInstance.close()
      sqliteInstance = new Database(dbPath)
      sqliteInstance.pragma("rekey='ApeAi@2026$SecureKey!'")
      sqliteInstance.pragma("key='ApeAi@2026$SecureKey!'")
      sqliteInstance.pragma('journal_mode = WAL')
    }

    sqliteInstance.pragma('foreign_keys = ON')

    dbInstance = drizzle(sqliteInstance)

    createTables(sqliteInstance)
    runMigrations(sqliteInstance)
    seedDefaultData(sqliteInstance)
    validateSchemaConsistency(sqliteInstance)

    // 数据库初始化完成后再确保存储路径存在
    try {
      ensureStoragePathExists()
    } catch (error) {
      console.warn('确保存储路径存在失败:', error)
    }

    return dbInstance
  } catch (error) {
    console.error('Database initialization failed:', error)
    if (error instanceof Error) {
      console.error('Error name:', error.name)
      console.error('Error message:', error.message)
      console.error('Error stack:', error.stack)
    }
    throw error
  }
}

function createTables(db: BetterSQLite3Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      cover_path TEXT,
      storage_path TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id),
      parent_id TEXT,
      name TEXT NOT NULL,
      content_type TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_categories_project_parent ON categories(project_id, parent_id);
    CREATE INDEX IF NOT EXISTS idx_categories_sort ON categories(sort_order);

    CREATE TABLE IF NOT EXISTS prompts (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL REFERENCES categories(id),
      name TEXT NOT NULL,
      latest_version_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_prompts_category ON prompts(category_id);

    CREATE TABLE IF NOT EXISTS versions (
      id TEXT PRIMARY KEY,
      prompt_id TEXT NOT NULL REFERENCES prompts(id),
      version_number INTEGER NOT NULL,
      content TEXT NOT NULL,
      note TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_versions_prompt_number ON versions(prompt_id, version_number);

    CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      version_id TEXT NOT NULL REFERENCES versions(id),
      name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_size INTEGER NOT NULL DEFAULT 0,
      file_type TEXT NOT NULL,
      content_type TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_assets_version ON assets(version_id);
    CREATE INDEX IF NOT EXISTS idx_assets_content_type ON assets(content_type);

    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id),
      name TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#6366f1',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS prompt_tags (
      prompt_id TEXT NOT NULL REFERENCES prompts(id),
      tag_id TEXT NOT NULL REFERENCES tags(id)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_prompt_tags_pk ON prompt_tags(prompt_id, tag_id);

    CREATE TABLE IF NOT EXISTS asset_tags (
      asset_id TEXT NOT NULL REFERENCES assets(id),
      tag_id TEXT NOT NULL REFERENCES tags(id)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_asset_tags_pk ON asset_tags(asset_id, tag_id);

    CREATE TABLE IF NOT EXISTS param_templates (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id),
      content_type TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_param_templates_project_type ON param_templates(project_id, content_type);

    CREATE TABLE IF NOT EXISTS param_fields (
      id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL REFERENCES param_templates(id),
      name TEXT NOT NULL,
      field_type TEXT NOT NULL,
      options TEXT,
      required INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_deleted INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS param_values (
      id TEXT PRIMARY KEY,
      version_id TEXT NOT NULL REFERENCES versions(id),
      field_id TEXT NOT NULL REFERENCES param_fields(id),
      value TEXT
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_param_values_version_field ON param_values(version_id, field_id);

    CREATE TABLE IF NOT EXISTS template_categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      content_type TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS public_templates (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL REFERENCES template_categories(id),
      name TEXT NOT NULL,
      content_type TEXT NOT NULL,
      content TEXT NOT NULL,
      description TEXT,
      use_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS template_param_values (
      id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL REFERENCES public_templates(id),
      field_name TEXT NOT NULL,
      field_type TEXT NOT NULL,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      target_name TEXT,
      detail TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON activity_logs(created_at);
    CREATE INDEX IF NOT EXISTS idx_activity_logs_target ON activity_logs(target_type, action);

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    -- AI创作台相关表
    CREATE TABLE IF NOT EXISTS creation_browser_profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS creation_accounts (
      id TEXT PRIMARY KEY,
      platform TEXT NOT NULL,
      platform_name TEXT NOT NULL,
      account_name TEXT NOT NULL,
      profile_id TEXT NOT NULL REFERENCES creation_browser_profiles(id),
      remarks TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS creation_preset_platforms (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      url TEXT NOT NULL,
      icon TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS creation_bookmarks (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      url TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS creation_history (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL REFERENCES creation_accounts(id),
      platform TEXT NOT NULL,
      url TEXT NOT NULL,
      project_id TEXT REFERENCES projects(id),
      action TEXT NOT NULL,
      snapshot TEXT,
      created_at TEXT NOT NULL
    );

    -- AI功能相关表
    CREATE TABLE IF NOT EXISTS ai_providers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      api_base TEXT NOT NULL,
      api_key TEXT NOT NULL,
      models TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      is_builtin INTEGER NOT NULL DEFAULT 0,
      is_default INTEGER NOT NULL DEFAULT 0,
      default_model TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_conversations (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'chat',
      context_type TEXT,
      context_id TEXT,
      provider_id TEXT REFERENCES ai_providers(id),
      model_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ai_conversations_type ON ai_conversations(type);
    CREATE INDEX IF NOT EXISTS idx_ai_conversations_context ON ai_conversations(context_type, context_id);

    CREATE TABLE IF NOT EXISTS ai_messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      tokens INTEGER,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ai_messages_conversation ON ai_messages(conversation_id);

    CREATE TABLE IF NOT EXISTS ai_roles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      system_prompt TEXT NOT NULL,
      description TEXT,
      is_builtin INTEGER NOT NULL DEFAULT 0,
      is_enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ai_roles_type ON ai_roles(type);
    CREATE INDEX IF NOT EXISTS idx_ai_roles_category ON ai_roles(category);
  `)
}

function runMigrations(db: BetterSQLite3Database): void {
  const migrations = [
    { table: 'projects', column: 'deleted_at', type: 'TEXT DEFAULT NULL' },
    { table: 'categories', column: 'deleted_at', type: 'TEXT DEFAULT NULL' },
    { table: 'prompts', column: 'deleted_at', type: 'TEXT DEFAULT NULL' },
    { table: 'public_templates', column: 'deleted_at', type: 'TEXT DEFAULT NULL' },
  ]

  for (const migration of migrations) {
    const columns = db.pragma(`table_info(${migration.table})`) as Array<{ name: string }>
    const columnExists = columns.some(col => col.name === migration.column)
    if (!columnExists) {
      db.exec(`ALTER TABLE ${migration.table} ADD COLUMN ${migration.column} ${migration.type}`)
    }
  }
}

function seedDefaultData(db: BetterSQLite3Database): void {
  // 检查模板分类是否已存在
  const categoryCount = db.prepare('SELECT COUNT(*) as count FROM template_categories').get() as { count: number }
  
  if (categoryCount.count === 0) {
    const now = new Date().toISOString()
    const insertCategory = db.prepare(
      'INSERT INTO template_categories (id, name, content_type, sort_order, created_at) VALUES (?, ?, ?, ?, ?)'
    )

    const defaultCategories = [
      { id: 'tc-video-general', name: '通用视频', contentType: 'video', sortOrder: 0 },
      { id: 'tc-video-cinematic', name: '电影风格', contentType: 'video', sortOrder: 1 },
      { id: 'tc-video-anime', name: '动漫风格', contentType: 'video', sortOrder: 2 },
      { id: 'tc-image-general', name: '通用绘图', contentType: 'image', sortOrder: 0 },
      { id: 'tc-image-portrait', name: '人像摄影', contentType: 'image', sortOrder: 1 },
      { id: 'tc-image-landscape', name: '风景场景', contentType: 'image', sortOrder: 2 },
      { id: 'tc-image-3d', name: '3D渲染', contentType: 'image', sortOrder: 3 },
    ]

    const insertMany = db.transaction(() => {
      for (const cat of defaultCategories) {
        insertCategory.run(cat.id, cat.name, cat.contentType, cat.sortOrder, now)
      }
    })

    insertMany()
  }

  // 预设平台数据
  const platformCount = db.prepare('SELECT COUNT(*) as count FROM creation_preset_platforms').get() as { count: number }
  if (platformCount.count === 0) {
    const insertPlatform = db.prepare(
      'INSERT INTO creation_preset_platforms (id, name, url, sort_order) VALUES (?, ?, ?, ?)'
    )
    const defaultPlatforms = [
      { id: 'doubao', name: '豆包', url: 'https://www.doubao.com', sortOrder: 0 },
      { id: 'jimeng', name: '即梦', url: 'https://jimeng.jianying.com', sortOrder: 1 },
      { id: 'kling', name: '可灵', url: 'https://klingai.com', sortOrder: 2 },
      { id: 'pika', name: 'Pika', url: 'https://pika.art', sortOrder: 3 },
      { id: "sora", name: "Sora", url: "https://sora.chatgpt.com", sortOrder: 4 },
      { id: "grok", name: "Grok", url: "https://grok.com", sortOrder: 5 }
    ]
    const insertPlatforms = db.transaction(() => {
      for (const platform of defaultPlatforms) {
        insertPlatform.run(platform.id, platform.name, platform.url, platform.sortOrder)
      }
    })
    insertPlatforms()
  }

  // 检查公共模板是否已存在
  const templateCount = db.prepare('SELECT COUNT(*) as count FROM public_templates').get() as { count: number }
  if (templateCount.count === 0) {
    const now = new Date().toISOString()
    const insertTemplate = db.prepare(
      'INSERT INTO public_templates (id, category_id, name, content_type, content, description, use_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)'
    )

    const defaultTemplates = [
      { id: 't-video-1', categoryId: 'tc-video-general', name: '风景视频生成', contentType: 'video', content: 'Create a beautiful 4K landscape video of nature with realistic water and sky effects. Include mountains, lakes, and flowing rivers.', description: '通用的自然风景视频生成提示词' },
      { id: 't-video-2', categoryId: 'tc-video-cinematic', name: '电影级科幻场景', contentType: 'video', content: 'A cinematic sci-fi scene with dramatic lighting, featuring futuristic cityscape with flying cars and neon lights. 4K resolution, cinematic color grading.', description: '适合科幻风格电影的提示词' },
      { id: 't-video-3', categoryId: 'tc-video-anime', name: '日本动漫风格', contentType: 'video', content: 'Anime style animation with vibrant colors, featuring a character walking through cherry blossom trees in spring. Studio Ghibli aesthetic.', description: '日本动漫风格提示词' },
      { id: 't-image-1', categoryId: 'tc-image-general', name: '超写实人像', contentType: 'image', content: 'Ultra realistic portrait photography, sharp details, perfect skin texture, professional studio lighting, 8K quality.', description: '通用的人像摄影提示词' },
      { id: 't-image-2', categoryId: 'tc-image-portrait', name: '时尚杂志风格', contentType: 'image', content: 'Fashion magazine style portrait, professional model, high-end fashion outfit, Vogue magazine aesthetic, soft lighting.', description: '时尚人像摄影提示词' },
      { id: 't-image-3', categoryId: 'tc-image-landscape', name: '壮丽风景摄影', contentType: 'image', content: 'Epic landscape photography, golden hour light, majestic mountains, clear lake reflection, National Geographic style.', description: '风景摄影提示词' },
      { id: 't-image-4', categoryId: 'tc-image-3d', name: '产品3D渲染', contentType: 'image', content: 'Professional 3D product render, realistic materials, clean background, studio lighting, high detail, commercial photography style.', description: '3D产品渲染提示词' },
    ]

    const insertTemplateMany = db.transaction(() => {
      for (const tpl of defaultTemplates) {
        insertTemplate.run(tpl.id, tpl.categoryId, tpl.name, tpl.contentType, tpl.content, tpl.description, now, now)
      }
    })

    insertTemplateMany()
  }

  // 预置AI服务商
  const aiProviderCount = db.prepare('SELECT COUNT(*) as count FROM ai_providers').get() as { count: number }
  if (aiProviderCount.count === 0) {
    const now = new Date().toISOString()
    const insertProvider = db.prepare(
      'INSERT INTO ai_providers (id, name, api_base, api_key, models, enabled, is_builtin, is_default, default_model, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    const defaultProviders = [
      {
        id: 'deepseek',
        name: 'DeepSeek',
        apiBase: 'https://api.deepseek.com',
        apiKey: '',
        models: JSON.stringify([
          { id: 'deepseek-chat', name: 'DeepSeek Chat', type: 'chat', maxTokens: 8192 },
          { id: 'deepseek-reasoner', name: 'DeepSeek Reasoner', type: 'chat', maxTokens: 8192 },
        ]),
        enabled: 0,
        isBuiltin: 1,
        isDefault: 1,
        defaultModel: 'deepseek-chat',
      },
      {
        id: 'openai',
        name: 'OpenAI',
        apiBase: 'https://api.openai.com',
        apiKey: '',
        models: JSON.stringify([
          { id: 'gpt-4o-mini', name: 'GPT-4o Mini', type: 'chat', maxTokens: 4096 },
          { id: 'gpt-4o', name: 'GPT-4o', type: 'chat', maxTokens: 4096 },
          { id: 'gpt-4o-vision', name: 'GPT-4o Vision', type: 'vision', maxTokens: 4096 },
          { id: 'dall-e-3', name: 'DALL-E 3', type: 'image_generation', imageApiType: 'openai_images', maxTokens: 4096 },
        ]),
        enabled: 0,
        isBuiltin: 1,
        isDefault: 0,
        defaultModel: 'gpt-4o-mini',
      },
      {
        id: 'doubao',
        name: '豆包',
        apiBase: 'https://ark.cn-beijing.volces.com/api/v3',
        apiKey: '',
        models: JSON.stringify([
          { id: 'doubao-pro-32k', name: 'Doubao Pro 32K', type: 'chat', maxTokens: 4096 },
          { id: 'doubao-pro-128k', name: 'Doubao Pro 128K', type: 'chat', maxTokens: 4096 },
          { id: 'doubao-seedream-4-5', name: 'Seedream 4.5', type: 'image_generation', imageApiType: 'chat_completions', maxTokens: 4096 },
        ]),
        enabled: 0,
        isBuiltin: 1,
        isDefault: 0,
        defaultModel: 'doubao-pro-32k',
      },
    ]
    const insertProviders = db.transaction(() => {
      for (const p of defaultProviders) {
        insertProvider.run(p.id, p.name, p.apiBase, p.apiKey, p.models, p.enabled, p.isBuiltin, p.isDefault, p.defaultModel, now, now)
      }
    })
    insertProviders()
  }

  // 预置智能体角色
  const aiRoleCount = db.prepare('SELECT COUNT(*) as count FROM ai_roles').get() as { count: number }
  if (aiRoleCount.count === 0) {
    const now = new Date().toISOString()
    const insertRole = db.prepare(
      'INSERT INTO ai_roles (id, name, type, category, system_prompt, description, is_builtin, is_enabled, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    const defaultRoles = [
      {
        id: 'optimize_prompt',
        name: '提示词优化',
        type: 'text',
        category: 'prompt_engineer',
        systemPrompt: `你是一个专业的AI提示词工程师。请分析用户提供的提示词并给出优化版本。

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
        description: '优化提示词，增加细节和专业性',
        sortOrder: 0,
      },
      {
        id: 'translate_prompt',
        name: '提示词翻译',
        type: 'text',
        category: 'translator',
        systemPrompt: `你是一个专业的AI提示词翻译专家。请将提示词从源语言翻译为目标语言。

要求：
1. 翻译要准确传达原始含义
2. 保留提示词中的专业术语和参数
3. 如果目标语言是英文，使用逗号分隔关键词
4. 如果目标语言是中文，保持语句通顺自然
5. 不要翻译模型参数（如seed、steps等数字参数）

直接输出翻译结果，不要添加额外说明。`,
        description: '将提示词翻译为其他语言',
        sortOrder: 1,
      },
      {
        id: 'expand_prompt',
        name: '提示词扩写',
        type: 'text',
        category: 'prompt_engineer',
        systemPrompt: `你是一个专业的AI提示词扩写专家。请基于用户提供的简短描述，扩写为完整、详细的提示词。

要求：
1. 保持原始意图和核心要素
2. 增加风格、光影、构图、氛围等细节描述
3. 添加质量增强词（如masterpiece, best quality等）
4. 使提示词结构清晰、层次分明
5. 扩写后的提示词应能直接用于AI生成

直接输出扩写后的提示词。`,
        description: '将简短描述扩写为完整提示词',
        sortOrder: 2,
      },
      {
        id: 'shrink_prompt',
        name: '提示词精简',
        type: 'text',
        category: 'prompt_engineer',
        systemPrompt: `你是一个专业的AI提示词精简专家。请精简用户提供的冗长提示词，保留核心要素。

要求：
1. 保留最核心的描述和关键要素
2. 删除冗余和重复的描述
3. 使用更精准的词汇替代长句
4. 确保精简后的提示词仍能产生相似效果
5. 优先保留对生成结果影响最大的关键词

直接输出精简后的提示词。`,
        description: '精简冗长的提示词',
        sortOrder: 3,
      },
      {
        id: 'suggest_tags',
        name: '标签推荐',
        type: 'text',
        category: 'tag_suggester',
        systemPrompt: `根据提示词内容，推荐5个最合适的标签。

要求：
1. 标签应涵盖：主题、风格、情绪、技术特征
2. 每个标签2-4个字，简洁精准
3. 避免过于宽泛的标签（如"好的"、"AI"）

请直接输出标签列表，每行一个，不要编号和额外说明。`,
        description: '根据提示词内容推荐标签',
        sortOrder: 4,
      },
      {
        id: 'image_generate',
        name: '图像生成',
        type: 'vision',
        category: 'image_generator',
        systemPrompt: `你是一个专业的AI图像生成专家。请根据用户的描述生成高质量的图像。

要求：
1. 理解用户的意图和风格偏好
2. 考虑构图、色彩、光影等因素
3. 生成符合用户期望的高质量图像
4. 如果用户描述不够详细，可以适当补充合理的细节`,
        description: '根据描述生成高质量图像',
        sortOrder: 0,
      },
      {
        id: 'image_edit',
        name: '图像编辑',
        type: 'vision',
        category: 'image_editor',
        systemPrompt: `你是一个专业的AI图像编辑专家。请根据用户的要求编辑图像。

要求：
1. 理解用户的编辑意图
2. 保持原始图像的核心特征
3. 按要求修改特定部分
4. 确保修改后的图像自然和谐`,
        description: '根据要求编辑现有图像',
        sortOrder: 1,
      },
      {
        id: 'image_understand',
        name: '图像理解',
        type: 'vision',
        category: 'image_analyzer',
        systemPrompt: `你是一个专业的AI图像理解专家。请分析用户提供的图像并给出详细的描述。

要求：
1. 详细描述图像内容
2. 分析构图、色彩、光影等元素
3. 识别图像中的关键对象和场景
4. 如有需要，提供改进建议`,
        description: '分析和理解图像内容',
        sortOrder: 2,
      },
    ]
    const insertRoles = db.transaction(() => {
      for (const r of defaultRoles) {
        insertRole.run(r.id, r.name, r.type, r.category, r.systemPrompt, r.description, 1, 1, r.sortOrder, now, now)
      }
    })
    insertRoles()
  }
}

function validateSchemaConsistency(db: BetterSQLite3Database): void {
  const schemaTables: Record<string, string> = {}
  for (const [key, value] of Object.entries(schema)) {
    if (key.endsWith('Relations')) continue
    const tableName = (value as any)?.[Symbol.for('drizzle:Name')]
    if (tableName && typeof tableName === 'string') {
      schemaTables[key] = tableName
    }
  }

  for (const [schemaKey, tableName] of Object.entries(schemaTables)) {
    const columns = db.pragma(`table_info(${tableName})`) as Array<{ name: string }>
    if (columns.length === 0) {
      console.error(`[Schema 校验] 表 "${tableName}" (Schema: ${schemaKey}) 在数据库中不存在`)
      continue
    }

    const tableConfig = (schema as any)[schemaKey]
    if (!tableConfig) continue

    const schemaColumns = new Set<string>()
    const columnsSymbol = Symbol.for('drizzle:Columns')
    const cols = tableConfig[columnsSymbol]
    if (cols && typeof cols === 'object') {
      for (const colKey of Object.keys(cols)) {
        const colName = (cols[colKey as any] as any)?.[Symbol.for('drizzle:Name')]
        if (colName && typeof colName === 'string') {
          schemaColumns.add(colName)
        }
      }
    }

    const dbColumns = new Set(columns.map(c => c.name))
    for (const col of schemaColumns) {
      if (!dbColumns.has(col)) {
        console.error(`[Schema 校验] 表 "${tableName}" 缺少列 "${col}"（Schema 中已定义但数据库中不存在）`)
      }
    }
    for (const col of dbColumns) {
      if (!schemaColumns.has(col)) {
        console.warn(`[Schema 校验] 表 "${tableName}" 多出列 "${col}"（数据库中存在但 Schema 中未定义）`)
      }
    }
  }
}

export function getDb(): ReturnType<typeof drizzle> {
  if (!dbInstance) {
    return initDatabase()
  }
  return dbInstance
}

export function getSqlite(): BetterSQLite3Database {
  if (!sqliteInstance) {
    initDatabase()
  }
  return sqliteInstance!
}

export function closeDatabase(): void {
  if (sqliteInstance) {
    sqliteInstance.close()
    sqliteInstance = null
    dbInstance = null
  }
}
