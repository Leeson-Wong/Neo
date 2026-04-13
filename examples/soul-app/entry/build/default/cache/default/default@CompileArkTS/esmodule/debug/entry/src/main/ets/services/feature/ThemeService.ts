import { Service, Observable } from "@normalized:N&&&neo/Index&0.0.1";
export class ThemeService extends Service {
    override tag = 'ThemeService';
    constructor() { super([]); }
    private themeObs = new Observable<string>('auto');
    override init(): void { }
    async load(): Promise<boolean> {
        this.themeObs.setValue('auto');
        return true;
    }
    getTheme(): string {
        return this.themeObs.getValue();
    }
    setTheme(theme: string): void {
        this.themeObs.setValue(theme);
    }
    getThemeObservable(): Observable<string> {
        return this.themeObs;
    }
}
