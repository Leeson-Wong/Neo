// ========== ReportService — FEATURE_PHASE ==========
import { Service } from 'neo'
import { Report } from '../../data/Models'
import { MockApi } from '../../data/MockApi'

export class ReportService extends Service {
  override tag = 'ReportService'

  override init(): void {}

  async load(): Promise<boolean> {
    return true
  }

  async submitReport(targetId: string, targetType: Report['targetType'], reason: string, description: string = ''): Promise<Report> {
    await MockApi.delay(300)
    const report: Report = {
      id: MockApi.generateId(),
      reporterId: 'me',
      targetId,
      targetType,
      reason,
      description,
      status: 'pending',
      createdAt: Date.now(),
    }
    console.info(`[Report] Submitted: ${report.id}`)
    return report
  }
}
