import { serviceManager, StateBinder, Observable } from 'neo'
import { CategoryTag } from '../components/CategoryTag'
import type { Category } from '../data/TaskModels'

@Component
export struct CategoryPage {
  @State categories: Category[] = []
  @State newName: string = ''
  @State newColor: string = '#3B82F6'
  private unbind: (() => void) | undefined

  aboutToAppear() {
    const catSvc = serviceManager.get<{
      getCategoriesObservable(): Observable<Category[]>
      getAllCategories(): Category[]
      addCategory(p: Partial<Category>): Category
      deleteCategory(id: string): void
    }>('CategoryService')

    if (catSvc) {
      this.unbind = StateBinder.bind<Category[]>(
        catSvc.getCategoriesObservable(), this, 'categories'
      )
      this.categories = catSvc.getAllCategories()
    }
  }

  aboutToDisappear() {
    this.unbind?.()
  }

  build() {
    Column({ space: 16 }) {
      Text('Categories')
        .fontSize(24)
        .fontWeight(FontWeight.Bold)
        .padding(16)

      // Category list
      List({ space: 8 }) {
        ForEach(this.categories, (cat: Category) => {
          ListItem() {
            Row() {
              Text(cat.icon)
                .fontSize(20)
              Text(cat.name)
                .fontSize(16)
                .layoutWeight(1)
              Text(`${cat.taskCount}`)
                .fontSize(14)
                .fontColor('#6B7280')
              Button('Delete')
                .fontSize(12)
                .backgroundColor('#EF4444')
                .fontColor('#FFFFFF')
                .borderRadius(8)
                .height(28)
                .onClick(() => {
                  const catSvc = serviceManager.get<{ deleteCategory(id: string): void }>('CategoryService')
                  catSvc?.deleteCategory(cat.id)
                })
            }
            .width('100%')
            .padding(12)
            .borderRadius(12)
            .backgroundColor('#FFFFFF')
            .shadow({ radius: 2, color: '#00000010' })
          }
        }, (cat: Category) => cat.id)
      }
      .layoutWeight(1)
      .padding({ left: 16, right: 16 })

      // Add category form
      Row({ space: 8 }) {
        TextInput({ text: this.newName, placeholder: 'Category name' })
          .onChange((v: string) => { this.newName = v })
          .layoutWeight(1)
          .borderRadius(8)
        Button('Add')
          .backgroundColor('#3B82F6')
          .fontColor('#FFFFFF')
          .borderRadius(8)
          .onClick(() => {
            if (!this.newName.trim()) return
            const catSvc = serviceManager.get<{ addCategory(p: Partial<Category>): Category }>('CategoryService')
            catSvc?.addCategory({ name: this.newName, color: this.newColor })
            this.newName = ''
          })
      }
      .width('100%')
      .padding(16)
    }
    .width('100%')
    .height('100%')
  }
}
