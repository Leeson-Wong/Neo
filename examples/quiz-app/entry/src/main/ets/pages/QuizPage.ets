/**
 * QuizPage — 逐题答题页
 * 绑定 QuizService 的 currentQuestion / progress / selectedOption
 */
import { router } from '@kit.ArkUI'
import { serviceManager, StateBinder, eventBus } from 'neo'
import { QuizService } from '../services/QuizService'
import { ThemeService } from '../services/ThemeService'
import { Question, QuizProgress } from '../data/QuizModels'
import { QuestionCard } from '../components/QuestionCard'
import { ProgressBar } from '../components/ProgressBar'

@Entry
@Component
struct QuizPage {
  @State currentQuestion: Question | null = null
  @State progress: QuizProgress = { currentIndex: 0, totalQuestions: 0, answeredCount: 0, percent: 0 }
  @State selectedOption: string = ''
  @State isDarkMode: boolean = false
  @State isCompleted: boolean = false
  private unbind: (() => void) | undefined
  private eventUnsub: (() => void) | undefined

  aboutToAppear() {
    const quizService = serviceManager.get<QuizService>('QuizService')!
    const themeService = serviceManager.get<ThemeService>('ThemeService')!

    this.isDarkMode = themeService.isDarkMode()

    this.unbind = StateBinder.bindAll([
      () => StateBinder.bind<Question | null>(quizService.currentQuestionObservable, this as Object, 'currentQuestion'),
      () => StateBinder.bind<QuizProgress>(quizService.progressObservable, this as Object, 'progress'),
      () => StateBinder.bind<string>(quizService.selectedOptionObservable, this as Object, 'selectedOption'),
    ])

    // 监听答题完成，跳转结果页
    this.eventUnsub = eventBus.on('quiz:completed', () => {
      this.isCompleted = true
      setTimeout(() => {
        router.replaceUrl({ url: 'pages/ResultPage' })
      }, 1500)
    })
  }

  aboutToDisappear() {
    this.unbind?.()
    this.eventUnsub?.()
  }

  build() {
    Column() {
      // 顶部导航栏
      Row() {
        Text('\u{2190}')
          .fontSize(24)
          .fontColor(this.isDarkMode ? '#E5E7EB' : '#374151')
          .onClick(() => {
            router.back()
          })

        Blank()

        Text('答题中')
          .fontSize(17)
          .fontWeight(FontWeight.Medium)
          .fontColor(this.isDarkMode ? '#F9FAFB' : '#111827')

        Blank()

        Text('  ')
          .fontSize(24)
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 12, bottom: 12 })

      // 进度条
      ProgressBar({
        progress: this.progress,
        isDarkMode: this.isDarkMode,
      })
        .padding({ left: 20, right: 20, top: 8, bottom: 16 })

      // 题目卡片
      if (this.currentQuestion) {
        Scroll() {
          QuestionCard({
            question: this.currentQuestion,
            selectedOptionId: this.selectedOption,
            isDarkMode: this.isDarkMode,
            onOptionSelect: (optionId: string) => {
              const quizService = serviceManager.get<QuizService>('QuizService')!
              quizService.selectOption(optionId)
            },
            onSubmit: () => {
              const quizService = serviceManager.get<QuizService>('QuizService')!
              quizService.submitAnswer()
            },
          })
        }
        .layoutWeight(1)
        .padding({ left: 16, right: 16 })
      } else if (this.isCompleted || this.progress.answeredCount > 0) {
        // 答题完成，显示加载中
        Column() {
          Text('\u{2728}')
            .fontSize(48)
            .margin({ bottom: 16 })

          Text('正在分析结果...')
            .fontSize(16)
            .fontColor(this.isDarkMode ? '#9CA3AF' : '#6B7280')
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
        .alignItems(HorizontalAlign.Center)
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor(this.isDarkMode ? '#0F172A' : '#F8FAFC')
  }
}
