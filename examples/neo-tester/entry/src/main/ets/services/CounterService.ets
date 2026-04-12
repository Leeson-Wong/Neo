import { Service, Observable, LogService } from 'neo'

export class CounterService extends Service {
  override tag = 'CounterService'
  private log = new LogService('CounterService')
  private countObs = new Observable<number>(0)

  init(): void {
    this.log.info('CounterService initialized')
  }

  getObservable(): Observable<number> {
    return this.countObs
  }

  getCount(): number {
    return this.countObs.getValue()
  }

  increment(): void {
    this.countObs.setValue(this.countObs.getValue() + 1)
  }

  decrement(): void {
    this.countObs.setValue(this.countObs.getValue() - 1)
  }

  reset(): void {
    this.countObs.setValue(0)
  }
}
