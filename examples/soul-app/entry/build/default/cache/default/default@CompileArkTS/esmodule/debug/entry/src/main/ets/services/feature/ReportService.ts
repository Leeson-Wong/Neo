import { Service } from "@normalized:N&&&neo/Index&0.0.1";
import type { Report } from '../../data/Models';
import { MockApi } from "@normalized:N&&&entry/src/main/ets/data/MockApi&";
export class ReportService extends Service {
    override tag = 'ReportService';
    constructor() { super([]); }
    override init(): void { }
    async load(): Promise<boolean> {
        return true;
    }
    async submitReport(targetId: string, targetType: 'user' | 'moment' | 'message', reason: string, description: string = ''): Promise<Report> {
        await MockApi.delay(300);
        const report: Report = {
            id: MockApi.generateId(),
            reporterId: 'me',
            targetId,
            targetType,
            reason,
            description,
            status: 'pending',
            createdAt: Date.now(),
        };
        console.info(`[Report] Submitted: ${report.id}`);
        return report;
    }
}
