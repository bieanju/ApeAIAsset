export type ContentType = 'video' | 'image' | 'music' | 'novel'

export type FieldType = 'text' | 'number' | 'select'

export type ActionType = 'create' | 'update' | 'delete'

export type TargetType = 'project' | 'prompt' | 'version' | 'asset'

export interface MigrationResult {
  total: number
  success: number
  failed: number
  errors: Array<{ assetId: string; error: string }>
}

export interface StorageStats {
  totalSize: number
  totalFiles: number
}

export interface Project {
  id: string
  name: string
  description: string | null
  coverPath: string | null
  storagePath: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

export interface Category {
  id: string
  projectId: string
  parentId: string | null
  name: string
  contentType: ContentType
  sortOrder: number
  createdAt: string
  deletedAt: string | null
}

export interface CategoryNode extends Category {
  children: CategoryNode[]
  promptCount: number
}

export interface Prompt {
  id: string
  categoryId: string
  name: string
  latestVersionId: string | null
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

export interface PromptListItem {
  id: string
  categoryId: string
  categoryName: string
  name: string
  latestVersionId: string | null
  versionCount: number
  assetCount: number
  createdAt: string
  updatedAt: string
}

export interface Version {
  id: string
  promptId: string
  versionNumber: number
  content: string
  note: string | null
  createdAt: string
}

export interface Asset {
  id: string
  versionId: string
  versionNumber?: number
  name: string
  filePath: string
  fileSize: number
  fileType: string
  contentType: ContentType
  createdAt: string
}

export interface Tag {
  id: string
  projectId: string
  name: string
  color: string
  createdAt: string
}

export interface PromptTag {
  promptId: string
  tagId: string
}

export interface AssetTag {
  assetId: string
  tagId: string
}

export interface ParamTemplate {
  id: string
  projectId: string
  contentType: ContentType
  createdAt: string
}

export interface ParamField {
  id: string
  templateId: string
  name: string
  fieldType: FieldType
  options: string | null
  required: number
  sortOrder: number
  isDeleted: number
}

export interface ParamValue {
  id: string
  versionId: string
  fieldId: string
  value: string | null
}

export interface TemplateCategory {
  id: string
  name: string
  contentType: ContentType
  sortOrder: number
  createdAt: string
}

export interface PublicTemplate {
  id: string
  categoryId: string
  name: string
  contentType: ContentType
  content: string
  description: string | null
  useCount: number
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

export interface TemplateParamValue {
  id: string
  templateId: string
  fieldName: string
  fieldType: FieldType
  value: string | null
}

export interface ActivityLog {
  id: string
  action: ActionType
  targetType: TargetType
  targetId: string
  targetName: string | null
  detail: string | null
  createdAt: string
}

export interface DashboardStats {
  projectCount: number
  promptCount: number
  assetCount: number
  versionCount: number
  projectCountDelta: number
  promptCountDelta: number
  assetCountDelta: number
  versionCountDelta: number
}

export interface CategoryDistribution {
  contentType: ContentType
  count: number
}

export interface TrendData {
  date: string
  promptCount: number
  assetCount: number
}

export interface AggregatedTrendData {
  period: string
  promptCount: number
  assetCount: number
  imageCount: number
  videoCount: number
}

export interface ProjectRank {
  id: string
  name: string
  assetCount: number
}

export interface VersionDiff {
  oldVersion: Version
  newVersion: Version
}

export interface ParamDiffItem {
  fieldName: string
  oldValue: string | null
  newValue: string | null
  changed: boolean
}

export interface ProjectStats {
  promptCount: number
  versionCount: number
  assetCount: number
  totalSize: number
  videoCount: number
  imageCount: number
  musicCount: number
  novelCount: number
}

// ==================== AI创作台相关类型 ====================

export interface CreationBrowserProfile {
  id: string
  name: string
  createdAt: string
  updatedAt: string
}

export interface CreationAccount {
  id: string
  platform: string
  platformName: string
  accountName: string
  profileId: string
  remarks?: string
  createdAt: string
  updatedAt: string
}

export interface CreationPresetPlatform {
  id: string
  name: string
  url: string
  icon?: string
  sortOrder: number
}

export interface CreationBookmark {
  id: string
  name: string
  url: string
  createdAt: string
}

export interface CreationHistory {
  id: string
  accountId: string
  platform: string
  url: string
  projectId?: string
  action: string
  snapshot?: string
  createdAt: string
}

// ==================== AI功能相关类型 ====================

export type AIModelType = 'chat' | 'vision' | 'image_generation'
export type ImageApiType = 'openai_images' | 'chat_completions'

export interface AIModel {
  id: string
  name: string
  type: AIModelType
  imageApiType?: ImageApiType
  maxTokens: number
}

export interface AIProvider {
  id: string
  name: string
  apiBase: string
  apiKey: string
  models: AIModel[]
  enabled: boolean
  isBuiltin: boolean
  isDefault: boolean
  defaultModel: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateProviderData {
  name: string
  apiBase: string
  apiKey: string
  models: AIModel[]
  defaultModel?: string
}

export interface UpdateProviderData {
  name?: string
  apiBase?: string
  apiKey?: string
  models?: AIModel[]
  enabled?: boolean
  defaultModel?: string | null
}

export type AIConversationType = 'chat' | 'optimize' | 'translate' | 'tag'
export type AIContextType = 'prompt' | 'project' | 'asset'

export interface AIConversation {
  id: string
  title: string
  type: AIConversationType
  contextType: AIContextType | null
  contextId: string | null
  providerId: string | null
  modelId: string | null
  createdAt: string
  updatedAt: string
}

export interface AIMessage {
  id: string
  conversationId: string
  role: 'system' | 'user' | 'assistant'
  content: string
  tokens: number | null
  createdAt: string
}

export interface AIChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface AIChatResult {
  content: string
  model: string
  usage: {
    promptTokens: number
    completionTokens: number
  }
}

export interface CreateConversationData {
  title: string
  type?: AIConversationType
  contextType?: AIContextType
  contextId?: string
  providerId?: string
  modelId?: string
}

export type RecycleBinItemType = 'project' | 'category' | 'prompt' | 'template'

export interface RecycleBinItem {
  id: string
  name: string
  type: RecycleBinItemType
  deletedAt: string | null
  parentId: string | null
  contentType: string | null
}
