// ⚠️ 此文件定义的表结构必须与 database.ts 中 createTables() 的 DDL 保持同步
// 修改任何表结构时，请同时修改两处
// Schema 版本: 1.0
// Drizzle ORM version: 0.36+

import { sqliteTable, text, integer, uniqueIndex, index } from 'drizzle-orm/sqlite-core'

export const projects = sqliteTable('projects', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  coverPath: text('cover_path'),
  storagePath: text('storage_path'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
})

export const categories = sqliteTable('categories', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => projects.id),
  parentId: text('parent_id'),
  name: text('name').notNull(),
  contentType: text('content_type').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  deletedAt: text('deleted_at'),
})

export const idxCategoriesProjectParent = index('idx_categories_project_parent').on(categories.projectId, categories.parentId)
export const idxCategoriesSort = index('idx_categories_sort').on(categories.sortOrder)

export const prompts = sqliteTable('prompts', {
  id: text('id').primaryKey(),
  categoryId: text('category_id').notNull().references(() => categories.id),
  name: text('name').notNull(),
  latestVersionId: text('latest_version_id'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
})

export const idxPromptsCategory = index('idx_prompts_category').on(prompts.categoryId)

export const versions = sqliteTable('versions', {
  id: text('id').primaryKey(),
  promptId: text('prompt_id').notNull().references(() => prompts.id),
  versionNumber: integer('version_number').notNull(),
  content: text('content').notNull(),
  note: text('note'),
  createdAt: text('created_at').notNull(),
})

export const idxVersionsPromptNumber = index('idx_versions_prompt_number').on(versions.promptId, versions.versionNumber)

export const assets = sqliteTable('assets', {
  id: text('id').primaryKey(),
  versionId: text('version_id').notNull().references(() => versions.id),
  name: text('name').notNull(),
  filePath: text('file_path').notNull(),
  fileSize: integer('file_size').notNull().default(0),
  fileType: text('file_type').notNull(),
  contentType: text('content_type').notNull(),
  createdAt: text('created_at').notNull(),
})

export const idxAssetsVersion = index('idx_assets_version').on(assets.versionId)
export const idxAssetsContentType = index('idx_assets_content_type').on(assets.contentType)

export const tags = sqliteTable('tags', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => projects.id),
  name: text('name').notNull(),
  color: text('color').notNull().default('#6366f1'),
  createdAt: text('created_at').notNull(),
})

export const promptTags = sqliteTable('prompt_tags', {
  promptId: text('prompt_id').notNull().references(() => prompts.id),
  tagId: text('tag_id').notNull().references(() => tags.id),
})

export const idxPromptTagsPk = uniqueIndex('idx_prompt_tags_pk').on(promptTags.promptId, promptTags.tagId)

export const assetTags = sqliteTable('asset_tags', {
  assetId: text('asset_id').notNull().references(() => assets.id),
  tagId: text('tag_id').notNull().references(() => tags.id),
})

export const idxAssetTagsPk = uniqueIndex('idx_asset_tags_pk').on(assetTags.assetId, assetTags.tagId)

export const paramTemplates = sqliteTable('param_templates', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => projects.id),
  contentType: text('content_type').notNull(),
  createdAt: text('created_at').notNull(),
})

export const idxParamTemplatesProjectType = uniqueIndex('idx_param_templates_project_type').on(paramTemplates.projectId, paramTemplates.contentType)

export const paramFields = sqliteTable('param_fields', {
  id: text('id').primaryKey(),
  templateId: text('template_id').notNull().references(() => paramTemplates.id),
  name: text('name').notNull(),
  fieldType: text('field_type').notNull(),
  options: text('options'),
  required: integer('required').notNull().default(0),
  sortOrder: integer('sort_order').notNull().default(0),
  isDeleted: integer('is_deleted').notNull().default(0),
})

export const paramValues = sqliteTable('param_values', {
  id: text('id').primaryKey(),
  versionId: text('version_id').notNull().references(() => versions.id),
  fieldId: text('field_id').notNull().references(() => paramFields.id),
  value: text('value'),
})

export const idxParamValuesVersionField = uniqueIndex('idx_param_values_version_field').on(paramValues.versionId, paramValues.fieldId)

export const templateCategories = sqliteTable('template_categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  contentType: text('content_type').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
})

export const publicTemplates = sqliteTable('public_templates', {
  id: text('id').primaryKey(),
  categoryId: text('category_id').notNull().references(() => templateCategories.id),
  name: text('name').notNull(),
  contentType: text('content_type').notNull(),
  content: text('content').notNull(),
  description: text('description'),
  useCount: integer('use_count').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
})

export const templateParamValues = sqliteTable('template_param_values', {
  id: text('id').primaryKey(),
  templateId: text('template_id').notNull().references(() => publicTemplates.id),
  fieldName: text('field_name').notNull(),
  fieldType: text('field_type').notNull(),
  value: text('value'),
})

export const activityLogs = sqliteTable('activity_logs', {
  id: text('id').primaryKey(),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  targetName: text('target_name'),
  detail: text('detail'),
  createdAt: text('created_at').notNull(),
})

export const idxActivityLogsCreated = index('idx_activity_logs_created').on(activityLogs.createdAt)
export const idxActivityLogsTarget = index('idx_activity_logs_target').on(activityLogs.targetType, activityLogs.action)

// ==================== AI创作台相关表 ====================

export const creationBrowserProfiles = sqliteTable('creation_browser_profiles', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
})

export const creationAccounts = sqliteTable('creation_accounts', {
  id: text('id').primaryKey(),
  platform: text('platform').notNull(),
  platformName: text('platform_name').notNull(),
  accountName: text('account_name').notNull(),
  profileId: text('profile_id').notNull().references(() => creationBrowserProfiles.id),
  remarks: text('remarks'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
})

export const creationPresetPlatforms = sqliteTable('creation_preset_platforms', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  url: text('url').notNull(),
  icon: text('icon'),
  sortOrder: integer('sort_order').notNull().default(0),
})

export const creationBookmarks = sqliteTable('creation_bookmarks', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  url: text('url').notNull(),
  createdAt: text('created_at').notNull(),
})

export const creationHistory = sqliteTable('creation_history', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull().references(() => creationAccounts.id),
  platform: text('platform').notNull(),
  url: text('url').notNull(),
  projectId: text('project_id').references(() => projects.id),
  action: text('action').notNull(),
  snapshot: text('snapshot'),
  createdAt: text('created_at').notNull(),
})

// ==================== AI功能相关表 ====================

export const aiProviders = sqliteTable('ai_providers', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  apiBase: text('api_base').notNull(),
  apiKey: text('api_key').notNull(),
  models: text('models').notNull(),
  enabled: integer('enabled').notNull().default(1),
  isBuiltin: integer('is_builtin').notNull().default(0),
  isDefault: integer('is_default').notNull().default(0),
  defaultModel: text('default_model'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
})

export const aiConversations = sqliteTable('ai_conversations', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  type: text('type').notNull().default('chat'),
  contextType: text('context_type'),
  contextId: text('context_id'),
  providerId: text('provider_id').references(() => aiProviders.id),
  modelId: text('model_id'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
})

export const idxAiConversationsType = index('idx_ai_conversations_type').on(aiConversations.type)
export const idxAiConversationsContext = index('idx_ai_conversations_context').on(aiConversations.contextType, aiConversations.contextId)

export const aiMessages = sqliteTable('ai_messages', {
  id: text('id').primaryKey(),
  conversationId: text('conversation_id').notNull().references(() => aiConversations.id, { onDelete: 'cascade' }),
  role: text('role').notNull(),
  content: text('content').notNull(),
  tokens: integer('tokens'),
  createdAt: text('created_at').notNull(),
})

export const idxAiMessagesConversation = index('idx_ai_messages_conversation').on(aiMessages.conversationId)
