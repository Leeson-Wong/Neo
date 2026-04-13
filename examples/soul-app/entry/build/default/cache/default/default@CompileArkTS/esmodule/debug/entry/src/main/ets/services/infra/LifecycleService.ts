import { Service, Observable } from "@normalized:N&&&neo/Index&0.0.1";
export class LifecycleService extends Service {
    override tag = 'LifecycleService';
    constructor() { super([]); }
    private foregroundObs = new Observable<boolean>(true);
    override init(): void { }
    async load(): Promise<boolean> {
        this.foregroundObs.setValue(true);
        return true;
    }
    isForeground(): boolean {
        return this.foregroundObs.getValue();
    }
    setForeground(fg: boolean): void {
        this.foregroundObs.setValue(fg);
    }
    getObservable(): Observable<boolean> {
        return this.foregroundObs;
    }
}
