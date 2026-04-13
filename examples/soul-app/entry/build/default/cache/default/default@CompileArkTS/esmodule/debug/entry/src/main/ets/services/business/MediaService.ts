import { Service, Observable } from "@normalized:N&&&neo/Index&0.0.1";
import { MockApi } from "@normalized:N&&&entry/src/main/ets/data/MockApi&";
export interface MediaUpload {
    id: string;
    url: string;
    type: 'image' | 'video';
    uploadedAt: number;
}
export class MediaService extends Service {
    override tag = 'MediaService';
    constructor() { super([]); }
    private uploadsObs = new Observable<MediaUpload[]>([]);
    override init(): void { }
    async load(): Promise<boolean> {
        return true;
    }
    async uploadImage(filePath: string): Promise<MediaUpload> {
        await MockApi.delay(800);
        const upload: MediaUpload = {
            id: MockApi.generateId(),
            url: `https://mock.img/${MockApi.generateId()}.jpg`,
            type: 'image',
            uploadedAt: Date.now(),
        };
        const current = this.uploadsObs.getValue();
        this.uploadsObs.setValue([...current, upload]);
        return upload;
    }
    async uploadVideo(filePath: string): Promise<MediaUpload> {
        await MockApi.delay(1500);
        const upload: MediaUpload = {
            id: MockApi.generateId(),
            url: `https://mock.video/${MockApi.generateId()}.mp4`,
            type: 'video',
            uploadedAt: Date.now(),
        };
        const current = this.uploadsObs.getValue();
        this.uploadsObs.setValue([...current, upload]);
        return upload;
    }
    getUploadsObservable(): Observable<MediaUpload[]> {
        return this.uploadsObs;
    }
}
