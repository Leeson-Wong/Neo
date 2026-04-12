import { Service, Observable, SerializationService, TypeSerializer, LogService } from 'neo'
import type { Category } from '../../data/TaskModels'
import { createCategory } from '../../data/TaskModels'
import { MOCK_CATEGORIES } from '../../data/MockData'

export class CategoryService extends Service {
  override tag = 'CategoryService'
  private log = new LogService('CategoryService')

  private categoriesObs: Observable<Category[]> = new Observable<Category[]>([])
  private serializer: SerializationService = new SerializationService()

  init(): void {
    // Register custom serializer for Category type
    this.serializer.register('Category', {
      serialize: (value: Object) => {
        const cat = value as Category
        return {
          id: cat.id,
          name: cat.name,
          color: cat.color,
          icon: cat.icon,
          taskCount: cat.taskCount
        } as Object
      },
      deserialize: (value: Object) => {
        const raw = value as Record<string, Object>
        return createCategory({
          id: raw['id'] as string,
          name: raw['name'] as string,
          color: raw['color'] as string,
          icon: raw['icon'] as string,
          taskCount: raw['taskCount'] as number
        }) as Object
      }
    } as TypeSerializer)
    this.log.info('CategoryService initialized with custom serializer')
  }

  override async load(): Promise<boolean> {
    // Try to load from DataStore first, fallback to mock data
    const dataStore = this.depServices.find(s => s.tag === 'DataStoreService')
    if (dataStore) {
      const repo = (dataStore as unknown as { getCategoryRepository(): { findAll(): Promise<Category[]> } }).getCategoryRepository()
      const categories = await repo.findAll()
      if (categories.length > 0) {
        this.categoriesObs.setValue(categories)
        return true
      }
    }

    // Load mock categories
    this.categoriesObs.setValue([...MOCK_CATEGORIES])
    this.log.info(`Loaded ${MOCK_CATEGORIES.length} default categories`)
    return true
  }

  getCategoriesObservable(): Observable<Category[]> {
    return this.categoriesObs
  }

  getAllCategories(): Category[] {
    return this.categoriesObs.getValue()
  }

  getCategoryById(id: string): Category | undefined {
    return this.categoriesObs.getValue().find(c => c.id === id)
  }

  addCategory(partial: Partial<Category>): Category {
    const category = createCategory(partial)
    this.categoriesObs.setValue([...this.categoriesObs.getValue(), category])
    this.log.info(`Category added: ${category.name}`)
    return category
  }

  updateCategory(category: Category): void {
    const cats = this.categoriesObs.getValue().map(c => c.id === category.id ? category : c)
    this.categoriesObs.setValue(cats)
  }

  deleteCategory(id: string): void {
    this.categoriesObs.setValue(this.categoriesObs.getValue().filter(c => c.id !== id))
    this.log.info(`Category deleted: ${id}`)
  }

  // Serialize/deserialize using SerializationService
  serialize(category: Category): string {
    return this.serializer.stringify(category as Object)
  }

  deserialize(json: string): Category {
    return this.serializer.parse<Category>(json)
  }

  serializeAll(): string {
    return this.serializer.stringify(this.categoriesObs.getValue() as Object)
  }
}
