// ========== SoulApp Data Models ==========

// --- User ---
export interface UserProfile {
  id: string
  nickname: string
  avatar: string
  gender: 'male' | 'female' | 'unknown'
  age: number
  signature: string
  tags: string[]
  location: string
  isOnline: boolean
  lastSeen: number
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'auto'
  language: string
  notificationEnabled: boolean
  locationEnabled: boolean
  showOnline: boolean
}

// --- Auth ---
export interface AuthToken {
  accessToken: string
  refreshToken: string
  expiresAt: number
}

// --- IM ---
export interface Conversation {
  id: string
  targetUser: UserProfile
  lastMessage?: ChatMessage
  unreadCount: number
  updatedAt: number
  isPinned: boolean
}

export interface ChatMessage {
  id: string
  conversationId: string
  senderId: string
  content: string
  type: 'text' | 'image' | 'gift' | 'voice' | 'system'
  timestamp: number
  isRead: boolean
  extra?: string
}

export interface TypingIndicator {
  conversationId: string
  userId: string
  isTyping: boolean
}

// --- Contact ---
export interface ContactRequest {
  id: string
  fromUser: UserProfile
  toUserId: string
  message: string
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: number
}

// --- Moment (广场/动态) ---
export interface Moment {
  id: string
  author: UserProfile
  content: string
  images: string[]
  tags: string[]
  likes: number
  comments: MomentComment[]
  isLiked: boolean
  createdAt: number
  location?: string
}

export interface MomentComment {
  id: string
  author: UserProfile
  content: string
  replyTo?: string
  createdAt: number
}

// --- Match (匹配) ---
export interface MatchProfile {
  user: UserProfile
  matchScore: number
  commonTags: string[]
  distance?: number
}

export interface MatchResult {
  targetUser: UserProfile
  matchedAt: number
  matchType: 'recommend' | 'nearby' | 'tag'
}

// --- Location ---
export interface GeoLocation {
  latitude: number
  longitude: number
  city: string
  district: string
}

export interface NearbyUser {
  user: UserProfile
  distance: number
  direction: string
}

// --- Gift ---
export interface Gift {
  id: string
  name: string
  icon: string
  price: number
  category: 'basic' | 'premium' | 'luxury'
  animation: string
}

export interface GiftTransaction {
  id: string
  gift: Gift
  fromUser: UserProfile
  toUser: UserProfile
  message: string
  createdAt: number
}

// --- ChatRoom (语聊房) ---
export interface ChatRoom {
  id: string
  name: string
  owner: UserProfile
  members: UserProfile[]
  maxMembers: number
  topic: string
  isLive: boolean
  createdAt: number
}

// --- Push ---
export interface PushNotification {
  id: string
  title: string
  body: string
  type: 'message' | 'match' | 'moment' | 'gift' | 'system'
  targetId: string
  isRead: boolean
  createdAt: number
}

// --- Search ---
export interface SearchResult {
  users: UserProfile[]
  moments: Moment[]
  chatRooms: ChatRoom[]
  query: string
}

// --- Story (24h 消失) ---
export interface Story {
  id: string
  author: UserProfile
  type: 'image' | 'video' | 'text'
  content: string
  mediaUrl?: string
  viewers: string[]
  createdAt: number
  expiresAt: number
}

// --- Game (互动小游戏) ---
export interface Game {
  id: string
  name: string
  icon: string
  type: 'quiz' | 'draw' | 'guess' | 'truth'
  minPlayers: number
  maxPlayers: number
}

export interface GameSession {
  id: string
  game: Game
  players: UserProfile[]
  status: 'waiting' | 'playing' | 'finished'
  scores: Record<string, number>
  startedAt?: number
}

// --- Emoji ---
export interface EmojiPack {
  id: string
  name: string
  icon: string
  emojis: string[]
  isFree: boolean
  price: number
}

// --- Report ---
export interface Report {
  id: string
  reporterId: string
  targetId: string
  targetType: 'user' | 'moment' | 'message'
  reason: string
  description: string
  status: 'pending' | 'reviewed' | 'resolved'
  createdAt: number
}

// --- Analytics ---
export interface AnalyticsEvent {
  name: string
  params: Record<string, string | number | boolean>
  timestamp: number
  sessionId: string
}
