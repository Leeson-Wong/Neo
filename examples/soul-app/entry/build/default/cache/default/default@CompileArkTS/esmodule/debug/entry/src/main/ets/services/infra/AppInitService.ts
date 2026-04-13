import { Service, Observable } from "@normalized:N&&&neo/Index&0.0.1";
export class AppInitService extends Service {
    override tag = 'AppInitService';
    constructor() { super([]); }
    private envObs = new Observable<string>('development');
    override init(): void {
        this.envObs.setValue('production');
    }
    async load(): Promise<boolean> {
        // Simulate config loading
        await new Promise<void>((resolve: Function) => { setTimeout(resolve, 100); });
        this.envObs.setValue('production');
        console.info(`[AppInit] Environment: ${this.envObs.getValue()}`);
        return true;
    }
    getEnvName(): string {
        return this.envObs.getValue();
    }
    getObservable(): Observable<string> {
        return this.envObs;
    }
}
