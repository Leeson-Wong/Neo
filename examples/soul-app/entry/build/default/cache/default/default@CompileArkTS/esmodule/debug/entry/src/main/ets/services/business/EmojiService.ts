import { Service, Observable } from "@normalized:N&&&neo/Index&0.0.1";
import type { EmojiPack } from '../../data/Models';
import { MOCK_EMOJI_PACKS } from "@normalized:N&&&entry/src/main/ets/data/MockData&";
import { MockApi } from "@normalized:N&&&entry/src/main/ets/data/MockApi&";
export class EmojiService extends Service {
    override tag = 'EmojiService';
    constructor() { super([]); }
    private packsObs = new Observable<EmojiPack[]>([]);
    override init(): void { }
    async load(): Promise<boolean> {
        this.packsObs.setValue(MOCK_EMOJI_PACKS);
        return true;
    }
    async getEmojiPacks(): Promise<EmojiPack[]> {
        return MockApi.call(this.packsObs.getValue(), { delay: 100 });
    }
    async getPack(packId: string): Promise<EmojiPack | undefined> {
        return this.packsObs.getValue().find(p => p.id === packId);
    }
    async installPack(packId: string): Promise<void> {
        await MockApi.delay(200);
        // Mock install
        console.info(`[Emoji] Pack ${packId} installed`);
    }
    getPacksObservable(): Observable<EmojiPack[]> {
        return this.packsObs;
    }
}
