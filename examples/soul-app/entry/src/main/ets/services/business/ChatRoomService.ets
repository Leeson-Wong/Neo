// ========== ChatRoomService — BUSINESS_PHASE ==========
import { Service, Observable, eventBus } from 'neo'
import { ChatRoom, UserProfile } from '../../data/Models'
import { MOCK_CHATROOMS, MOCK_USERS } from '../../data/MockData'
import { MockApi } from '../../data/MockApi'

export class ChatRoomService extends Service {
  override tag = 'ChatRoomService'
  private roomsObs = new Observable<ChatRoom[]>([])
  private currentRoomObs = new Observable<ChatRoom | null>(null)

  override init(): void {}

  async load(): Promise<boolean> {
    this.roomsObs.setValue(MOCK_CHATROOMS)
    return true
  }

  async getRooms(): Promise<ChatRoom[]> {
    return MockApi.call(this.roomsObs.getValue(), { delay: 200 })
  }

  async joinRoom(roomId: string): Promise<ChatRoom> {
    await MockApi.delay(300)
    const room = this.roomsObs.getValue().find(r => r.id === roomId)
    if (!room) throw new Error('Room not found')
    this.currentRoomObs.setValue(room)
    eventBus.emit('chatroom:joined', { roomId, room })
    return room
  }

  async leaveRoom(): Promise<void> {
    const room = this.currentRoomObs.getValue()
    if (room) {
      eventBus.emit('chatroom:left', { roomId: room.id })
    }
    this.currentRoomObs.setValue(null)
  }

  async createRoom(name: string, topic: string): Promise<ChatRoom> {
    await MockApi.delay(400)
    const room: ChatRoom = {
      id: MockApi.generateId(),
      name,
      owner: MOCK_USERS[0],
      members: [MOCK_USERS[0]],
      maxMembers: 20,
      topic,
      isLive: false,
      createdAt: Date.now(),
    }
    this.roomsObs.setValue([room, ...this.roomsObs.getValue()])
    return room
  }

  getCurrentRoom(): ChatRoom | null {
    return this.currentRoomObs.getValue()
  }

  getRoomsObservable(): Observable<ChatRoom[]> {
    return this.roomsObs
  }

  getCurrentRoomObservable(): Observable<ChatRoom | null> {
    return this.currentRoomObs
  }
}
