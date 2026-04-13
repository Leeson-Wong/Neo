import { Service, Observable } from "@normalized:N&&&neo/Index&0.0.1";
import type { Story } from '../../data/Models';
import { MOCK_STORIES, MOCK_USERS } from "@normalized:N&&&entry/src/main/ets/data/MockData&";
import { MockApi } from "@normalized:N&&&entry/src/main/ets/data/MockApi&";
export class StoryService extends Service {
    override tag = 'StoryService';
    constructor() { super([]); }
    private storiesObs = new Observable<Story[]>([]);
    override init(): void { }
    async load(): Promise<boolean> {
        this.storiesObs.setValue(MOCK_STORIES);
        return true;
    }
    async getStories(): Promise<Story[]> {
        // Filter out expired stories
        const now = Date.now();
        const active = this.storiesObs.getValue().filter(s => s.expiresAt > now);
        return MockApi.call(active, { delay: 200 });
    }
    async publishStory(type: 'image' | 'video' | 'text', content: string, mediaUrl?: string): Promise<Story> {
        await MockApi.delay(500);
        const story: Story = {
            id: MockApi.generateId(),
            author: MOCK_USERS[0],
            type,
            content,
            mediaUrl,
            viewers: [],
            createdAt: Date.now(),
            expiresAt: Date.now() + 86400000, // 24h
        };
        const current = this.storiesObs.getValue();
        this.storiesObs.setValue([story, ...current]);
        return story;
    }
    async viewStory(storyId: string): Promise<void> {
        const stories = this.storiesObs.getValue().map((s: Story): Story => {
            if (s.id === storyId) {
                const updated: Story = {
                    id: s.id, author: s.author, type: s.type, content: s.content,
                    mediaUrl: s.mediaUrl, viewers: [...s.viewers, 'me'],
                    createdAt: s.createdAt, expiresAt: s.expiresAt,
                };
                return updated;
            }
            return s;
        });
        this.storiesObs.setValue(stories);
    }
    getStoriesObservable(): Observable<Story[]> {
        return this.storiesObs;
    }
}
