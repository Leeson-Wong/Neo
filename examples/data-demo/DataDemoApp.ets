/**
 * ark-layer 数据层示例
 *
 * 展示：PreferenceRepository / RdbRepository / MemoryRepository 的 CRUD 操作
 */
import {
  PreferenceRepository, RdbRepository, MemoryRepository
} from 'ark-layer'

// ========================
// 数据模型
// ========================

interface UserSettings {
  theme: string
  language: string
  notifications: boolean
}

interface Note {
  id: string
  title: string
  content: string
  createdAt: number
}

// ========================
// 1. PreferenceRepository — KV 存储（设置/配置）
// ========================

class SettingsDemo {
  private repo: PreferenceRepository<UserSettings>

  constructor(context: Context) {
    this.repo = new PreferenceRepository<UserSettings>('user_settings', context)
  }

  async run(): Promise<void> {
    // 保存
    await this.repo.save('default', { theme: 'dark', language: 'zh', notifications: true })

    // 查找
    const settings = await this.repo.findById('default')
    console.info('Settings:', JSON.stringify(settings))

    // 更新
    await this.repo.save('default', { theme: 'light', language: 'en', notifications: false })

    // 检查存在
    const exists = await this.repo.existsById('default')
    console.info('Exists:', exists)

    // 计数
    const count = await this.repo.count()
    console.info('Count:', count)
  }
}

// ========================
// 2. RdbRepository — SQLite 关系型存储
// ========================

class NotesDemo {
  private repo: RdbRepository<Note>

  constructor(context: Context) {
    this.repo = new RdbRepository<Note>(
      'notes_db',
      'notes',
      context,
      'CREATE TABLE IF NOT EXISTS notes (id TEXT PRIMARY KEY, data TEXT)'
    )
  }

  async run(): Promise<void> {
    // 保存
    await this.repo.save('n1', {
      id: 'n1',
      title: 'Meeting Notes',
      content: 'Discussed ark-layer architecture',
      createdAt: Date.now(),
    })

    await this.repo.save('n2', {
      id: 'n2',
      title: 'TODO',
      content: 'Implement StateBinder',
      createdAt: Date.now(),
    })

    // 查找单个
    const note = await this.repo.findById('n1')
    console.info('Note:', JSON.stringify(note))

    // 查找所有
    const allNotes = await this.repo.findAll()
    console.info('All notes:', allNotes.length)

    // 删除
    await this.repo.deleteById('n2')
    const remaining = await this.repo.count()
    console.info('Remaining:', remaining)
  }
}

// ========================
// 3. MemoryRepository — 内存存储（测试/原型）
// ========================

class MemoryDemo {
  private repo: MemoryRepository<UserSettings> = new MemoryRepository<UserSettings>()

  async run(): Promise<void> {
    // 快速 CRUD，无需 Context
    await this.repo.save('test', { theme: 'auto', language: 'en', notifications: true })

    const data = await this.repo.findById('test')
    console.info('Memory data:', JSON.stringify(data))

    // 测试完清理
    await this.repo.deleteAll()
  }
}
