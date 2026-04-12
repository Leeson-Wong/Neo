import {
  ValidationService, ConverterService, SerializationService
} from 'neo'

@Component
export struct UtilPage {
  @State logs: string[] = []

  private addLog(msg: string): void {
    this.logs = [...this.logs, msg]
  }

  build() {
    Column() {
      Text('Util: Validation + Converter + Serialization')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .padding(12)

      Flex({ wrap: FlexWrap.Wrap, space: { main: LengthMetrics.vp(8), cross: LengthMetrics.vp(8) } }) {
        // Validation
        Button('Validate: pass')
          .fontSize(12)
          .onClick(() => {
            const v = new ValidationService()
            v.addRule({ field: 'name', check: (val: Object) => String(val).length > 0, message: 'required' })
            const errors = v.validate({ name: 'hello' } as Record<string, Object>)
            this.addLog(`[Validation] pass: errors=${errors.length}`)
          })

        Button('Validate: fail')
          .fontSize(12)
          .onClick(() => {
            const v = new ValidationService()
            v.addRule({ field: 'email', check: (val: Object) => String(val).includes('@'), message: 'invalid email' })
            const errors = v.validate({ email: 'no-at-sign' } as Record<string, Object>)
            this.addLog(`[Validation] fail: ${errors.map((e: Record<string, string>) => e['message']).join(', ')}`)
          })

        // Converter
        Button('Convert: number->string')
          .fontSize(12)
          .onClick(() => {
            const c = new ConverterService().registerBuiltins()
            const result = c.convert(42 as Object, 'string')
            this.addLog(`[Converter] 42 -> "${result}"`)
          })

        Button('Convert: string->number')
          .fontSize(12)
          .onClick(() => {
            const c = new ConverterService().registerBuiltins()
            const result = c.convert('123' as Object, 'number')
            this.addLog(`[Converter] "123" -> ${result}`)
          })

        // Serialization
        Button('Serialize')
          .fontSize(12)
          .onClick(() => {
            const s = new SerializationService().registerBuiltins()
            const json = s.stringify({ a: 1, b: 'hello' } as Object)
            this.addLog(`[Serial] stringify: ${json}`)
          })

        Button('Deserialize')
          .fontSize(12)
          .onClick(() => {
            const s = new SerializationService().registerBuiltins()
            const obj = s.parse<Record<string, Object>>('{"x":10,"y":"world"}')
            this.addLog(`[Serial] parse: x=${obj['x']}, y=${obj['y']}`)
          })

        Button('Clear')
          .fontSize(12)
          .backgroundColor('#EF4444')
          .onClick(() => { this.logs = [] })
      }
      .padding({ left: 12, right: 12 })

      Scroll() {
        Column() {
          ForEach(this.logs, (log: string) => {
            Text(log).fontSize(11).fontColor('#374151').width('100%').padding({ top: 2, bottom: 2 })
          })
        }
      }
      .padding(12)
      .layoutWeight(1)
    }
    .width('100%')
    .height('100%')
  }
}
