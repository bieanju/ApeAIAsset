import { getSqlite } from './database'
import { logActivity } from './activityLog'
import { getCategoryTree } from './category'
import { AppError, ErrorCode } from '../ipc/errors'
import { escapeLike } from './utils'
import type { Project, CategoryNode } from '../../src/types'

export function getAllProjects(): Project[] {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, name, description, cover_path as coverPath, storage_path as storagePath, created_at as createdAt, updated_at as updatedAt, deleted_at as deletedAt FROM projects WHERE deleted_at IS NULL ORDER BY updated_at DESC'
    )
    .all() as Project[]
}

export function getProjectById(id: string): Project | undefined {
  const db = getSqlite()
  return db
    .prepare(
      'SELECT id, name, description, cover_path as coverPath, storage_path as storagePath, created_at as createdAt, updated_at as updatedAt, deleted_at as deletedAt FROM projects WHERE id = ? AND deleted_at IS NULL'
    )
    .get(id) as Project | undefined
}

export function createProject(data: {
  name: string
  description?: string
  storagePath: string
}): Project {
  const db = getSqlite()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()

  db.prepare(
    'INSERT INTO projects (id, name, description, cover_path, storage_path, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, data.name, data.description ?? null, null, data.storagePath, now, now)

  logActivity('create', 'project', id, data.name)

  return getProjectById(id)!
}

export function updateProject(
  id: string,
  data: Partial<Pick<Project, 'name' | 'description' | 'coverPath'>>
): Project {
  const db = getSqlite()
  const existing = getProjectById(id)
  if (!existing) throw new AppError('项目不存在', ErrorCode.NOT_FOUND)

  const now = new Date().toISOString()
  const updates: string[] = []
  const values: unknown[] = []

  if (data.name !== undefined && data.name !== existing.name) {
    updates.push('name = ?')
    values.push(data.name)
  }
  if (data.description !== undefined && data.description !== existing.description) {
    updates.push('description = ?')
    values.push(data.description)
  }
  if (data.coverPath !== undefined && data.coverPath !== existing.coverPath) {
    updates.push('cover_path = ?')
    values.push(data.coverPath)
  }

  if (updates.length === 0) return existing

  updates.push('updated_at = ?')
  values.push(now)
  values.push(id)

  db.prepare(`UPDATE projects SET ${updates.join(', ')} WHERE id = ?`).run(...values)

  logActivity('update', 'project', id, data.name ?? existing.name)

  return getProjectById(id)!
}

export function deleteProject(id: string): void {
  const db = getSqlite()
  const existing = getProjectById(id)
  if (!existing) throw new AppError('项目不存在', ErrorCode.NOT_FOUND)

  const now = new Date().toISOString()

  const softDeleteAll = db.transaction(() => {
    db.prepare('UPDATE projects SET deleted_at = ? WHERE id = ?').run(now, id)

    const categoryIds = db
      .prepare('SELECT id FROM categories WHERE project_id = ? AND deleted_at IS NULL')
      .all(id) as Array<{ id: string }>

    for (const cat of categoryIds) {
      db.prepare('UPDATE categories SET deleted_at = ? WHERE id = ?').run(now, cat.id)

      const promptIds = db
        .prepare('SELECT id FROM prompts WHERE category_id = ? AND deleted_at IS NULL')
        .all(cat.id) as Array<{ id: string }>

      for (const p of promptIds) {
        db.prepare('UPDATE prompts SET deleted_at = ? WHERE id = ?').run(now, p.id)
      }
    }
  })

  softDeleteAll()
  logActivity('delete', 'project', id, existing.name)
}

export function searchProjects(query: string): Project[] {
  const db = getSqlite()
  return db
    .prepare(
      "SELECT id, name, description, cover_path as coverPath, storage_path as storagePath, created_at as createdAt, updated_at as updatedAt, deleted_at as deletedAt FROM projects WHERE deleted_at IS NULL AND name LIKE ? ESCAPE '\\' ORDER BY updated_at DESC"
    )
    .all(`%${escapeLike(query)}%`) as Project[]
}

export function getProjectStats(projectId: string): {
  promptCount: number
  versionCount: number
  assetCount: number
  totalSize: number
  videoCount: number
  imageCount: number
  musicCount: number
  novelCount: number
} {
  const db = getSqlite()

  const stats = db.prepare(
    `SELECT
       (SELECT COUNT(*) FROM prompts p
        INNER JOIN categories c ON p.category_id = c.id
        WHERE c.project_id = ? AND p.deleted_at IS NULL AND c.deleted_at IS NULL) as promptCount,
       (SELECT COUNT(*) FROM versions v
        INNER JOIN prompts p ON v.prompt_id = p.id
        INNER JOIN categories c ON p.category_id = c.id
        WHERE c.project_id = ? AND p.deleted_at IS NULL AND c.deleted_at IS NULL) as versionCount,
       COUNT(a.id) as assetCount,
       COALESCE(SUM(a.file_size), 0) as totalSize,
       SUM(CASE WHEN a.content_type = 'video' THEN 1 ELSE 0 END) as videoCount,
       SUM(CASE WHEN a.content_type = 'image' THEN 1 ELSE 0 END) as imageCount,
       SUM(CASE WHEN a.content_type = 'music' THEN 1 ELSE 0 END) as musicCount,
       SUM(CASE WHEN a.content_type = 'novel' THEN 1 ELSE 0 END) as novelCount
     FROM assets a
     INNER JOIN versions v ON a.version_id = v.id
     INNER JOIN prompts p ON v.prompt_id = p.id
     INNER JOIN categories c ON p.category_id = c.id
     WHERE c.project_id = ?`
  ).get(projectId, projectId, projectId) as {
    promptCount: number
    versionCount: number
    assetCount: number
    totalSize: number
    videoCount: number
    imageCount: number
    musicCount: number
    novelCount: number
  }

  return {
    promptCount: stats.promptCount || 0,
    versionCount: stats.versionCount || 0,
    assetCount: stats.assetCount || 0,
    totalSize: stats.totalSize || 0,
    videoCount: stats.videoCount || 0,
    imageCount: stats.imageCount || 0,
    musicCount: stats.musicCount || 0,
    novelCount: stats.novelCount || 0,
  }
}

export function getProjectWithDetails(projectId: string) {
  const db = getSqlite()
  
  console.log('=== getProjectWithDetails 开始执行 ===')
  console.log('Project ID:', projectId)

  const project = getProjectById(projectId)
  if (!project) {
    console.log('项目不存在')
    return undefined
  }

  // 获取完整的分类树形结构
  const categoryTree = getCategoryTree(projectId)
  console.log('原始分类树结构:', JSON.stringify(categoryTree, null, 2))

  // 获取所有提示词并按分类分组
  const promptsByCategory = new Map<string, Array<{ id: string; title: string; contentPreview?: string; content?: string }>>()

  const prompts = db
    .prepare(
      `SELECT p.id, p.name, p.category_id as categoryId, v.content
       FROM prompts p
       LEFT JOIN versions v ON p.latest_version_id = v.id
       WHERE p.category_id IN (SELECT id FROM categories WHERE project_id = ? AND deleted_at IS NULL)
       AND p.deleted_at IS NULL
       ORDER BY p.updated_at DESC`
    )
    .all(projectId) as Array<{ id: string; name: string; categoryId: string; content?: string }>

  console.log('所有提示词:', prompts)

  for (const p of prompts) {
    if (!promptsByCategory.has(p.categoryId)) {
      promptsByCategory.set(p.categoryId, [])
    }
    promptsByCategory.get(p.categoryId)!.push({
      id: p.id,
      title: p.name,
      content: p.content,
      contentPreview: p.content ? p.content.substring(0, 200) : undefined
    })
  }

  // 递归函数：将提示词添加到树形分类结构中
  function addPromptsToTree(nodes: CategoryNode[], level: number = 0): Array<any> {
    const indent = '  '.repeat(level)
    console.log(`${indent}处理分类层级`, level)
    
    return nodes.map(node => {
      console.log(`${indent}分类:`, node.name, 'ID:', node.id, '子分类:', node.children.length)
      
      const childrenWithPrompts = node.children.length > 0 
        ? addPromptsToTree(node.children, level + 1) 
        : []
      
      const promptsForCategory = promptsByCategory.get(node.id) || []
      console.log(`${indent}该分类下的提示词:`, promptsForCategory.length, '个')
      
      const result = {
        id: node.id,
        name: node.name,
        contentType: node.contentType,
        parentId: node.parentId,
        prompts: promptsForCategory,
        children: childrenWithPrompts
      }
      
      console.log(`${indent}构建结果:`, result)
      return result
    })
  }

  const categoriesWithPrompts = addPromptsToTree(categoryTree)
  console.log('=== 最终结果 ===')
  console.log('完整分类树:', JSON.stringify(categoriesWithPrompts, null, 2))

  // 直接在后端把树扁平化，这样前端不用递归
  const flatList: Array<any> = []
  
  function flatten(nodes: any[], level: number = 0) {
    for (const node of nodes) {
      // 添加分类
      flatList.push({
        type: 'category',
        id: node.id,
        name: node.name,
        contentType: node.contentType,
        parentId: node.parentId,
        level: level
      })
      
      // 添加这个分类下的提示词
      const promptsForCategory = promptsByCategory.get(node.id) || []
      for (const prompt of promptsForCategory) {
        flatList.push({
          type: 'prompt',
          categoryId: node.id,
          ...prompt,
          level: level + 1
        })
      }
      
      // 递归处理子分类
      if (node.children && node.children.length > 0) {
        flatten(node.children, level + 1)
      }
    }
  }
  
  flatten(categoryTree)
  console.log('=== 后端扁平化结果 ===')
  console.log('扁平化列表:', flatList)

  const stats = getProjectStats(projectId)

  const result = {
    ...project,
    flatList: flatList, // 直接返回扁平化后的列表
    categories: categoriesWithPrompts, // 也保留原始树形结构
    stats
  }

  console.log('=== 返回结果 ===')
  console.log('flatList 长度:', flatList.length)

  return result
}
