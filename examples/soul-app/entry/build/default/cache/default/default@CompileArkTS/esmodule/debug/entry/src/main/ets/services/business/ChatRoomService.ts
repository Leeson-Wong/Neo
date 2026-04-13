import { Service, Observable, eventBus } from "@normalized:N&&&neo/Index&0.0.1";
import type { ChatRoom } from '../../data/Models';
import { MOCK_CHATROOMS, MOCK_USERS } from "@normalized:N&&&entry/src/main/ets/data/MockData&";
import { MockApi } from "@normalized:N&&&entry/src/main/ets/data/MockApi&";
export class ChatRoomService extends Service {
    override tag = 'ChatRoomService';
    constructor() { super([]); }
    private roomsObs = new Observable<ChatRoom[]>([]);
    private currentRoomObs = new Observable<ChatRoom | null>(null);
    override init(): void { }
    async load(): Promise<boolean> {
        this.roomsObs.setValue(MOCK_CHATROOMS);
        return true;
    }
    async getRooms(): Promise<ChatRoom[]> {
        return MockApi.call(this.roomsObs.getValue(), { delay: 200 });
    }
    async joinRoom(roomId: string): Promise<ChatRoom> {
        await MockApi.delay(300);
        const room = this.roomsObs.getValue().find(r => r.id === roomId);
        if (!room)
            throw new Error('Room not found');
        this.currentRoomObs.setValue(room);
        const payload0 = new Map<string, Object>();
        payload0.set('roomId', roomId);
        payload0.set('room', room as Object);
        eventBus.emit('chatroom:joined', payload0 as Object);
        return room;
    }
    async leaveRoom(): Promise<void> {
        const room = this.currentRoomObs.getValue();
        if (room) {
            const payload1 = new Map<string, Object>();
            payload1.set('roomId', room.id);
            eventBus.emit('chatroom:left', payload1 as Object);
        }
        this.currentRoomObs.setValue(null);
    }
    async createRoom(name: string, topic: string): Promise<ChatRoom> {
        await MockApi.delay(400);
        const room: ChatRoom = {
            id: MockApi.generateId(),
            name,
            owner: MOCK_USERS[0],
            members: [MOCK_USERS[0]],
            maxMembers: 20,
            topic,
            isLive: false,
            createdAt: Date.now(),
        };
        this.roomsObs.setValue([room, ...this.roomsObs.getValue()]);
        return room;
    }
    getCurrentRoom(): ChatRoom | null {
        return this.currentRoomObs.getValue();
    }
    getRoomsObservable(): Observable<ChatRoom[]> {
        return this.roomsObs;
    }
    getCurrentRoomObservable(): Observable<ChatRoom | null> {
        return this.currentRoomObs;
    }
}
