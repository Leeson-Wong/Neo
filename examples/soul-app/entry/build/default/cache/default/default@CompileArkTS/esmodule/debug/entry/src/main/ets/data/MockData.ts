import type { UserProfile, UserSettings, AuthToken, Conversation, ChatMessage, ContactRequest, Moment, MomentComment, MatchProfile, GeoLocation, NearbyUser, Gift, ChatRoom, PushNotification, Story, Game, EmojiPack } from './Models';
import { MockApi } from "@normalized:N&&&entry/src/main/ets/data/MockApi&";
// --- Mock Users ---
const MOCK_AVATARS: string[] = [
    'https://mock.img/avatar1.jpg', 'https://mock.img/avatar2.jpg',
    'https://mock.img/avatar3.jpg', 'https://mock.img/avatar4.jpg',
    'https://mock.img/avatar5.jpg', 'https://mock.img/avatar6.jpg',
];
const MOCK_NAMES: string[] = [
    '星河漫步', '午夜旅人', '温柔暴风', '梦境旅者', '光年之外',
    '夏日晚风', '北极星辰', '深海鲸鱼', '森林精灵', '云端歌者',
    '月下独酌', '时光酿酒', '雨后彩虹', '清风明月', '落日飞车',
];
const MOCK_TAGS: string[] = [
    '摄影', '旅行', '音乐', '读书', '电影', '美食', '健身', '编程',
    '绘画', '游戏', '咖啡', '猫咪', '追剧', '冥想', '滑板',
];
const MOCK_SIGNATURES: string[] = [
    '生活是一场旅行', '遇见有趣的灵魂', '在星空下思考人生',
    '用镜头记录世界', '每一天都值得期待', '保持热爱，奔赴山海',
];
function randomUser(id?: string): UserProfile {
    const userId: string = id ?? MockApi.generateId();
    const tags: string[] = [];
    const tagCount: number = MockApi.randomBetween(2, 5);
    for (let t = 0; t < tagCount; t++) {
        tags.push(MOCK_TAGS[MockApi.randomBetween(0, MOCK_TAGS.length - 1)]);
    }
    const genderIdx: number = MockApi.randomBetween(0, 2);
    const genders: ('male' | 'female' | 'unknown')[] = ['male', 'female', 'unknown'];
    const profile: UserProfile = {
        id: userId,
        nickname: MockApi.randomFrom<string>(MOCK_NAMES),
        avatar: MockApi.randomFrom<string>(MOCK_AVATARS),
        gender: genders[genderIdx],
        age: MockApi.randomBetween(18, 35),
        signature: MockApi.randomFrom<string>(MOCK_SIGNATURES),
        tags: tags,
        location: '上海市',
        isOnline: Math.random() > 0.4,
        lastSeen: Date.now() - MockApi.randomBetween(0, 86400000),
    };
    return profile;
}
export const MOCK_CURRENT_USER: UserProfile = {
    id: 'me',
    nickname: '孤独星球',
    avatar: 'https://mock.img/me.jpg',
    gender: 'unknown',
    age: 25,
    signature: '在宇宙中寻找另一个自己',
    tags: ['摄影', '音乐', '旅行', '编程'],
    location: '上海市',
    isOnline: true,
    lastSeen: Date.now(),
};
export const MOCK_SETTINGS: UserSettings = {
    theme: 'auto',
    language: 'zh-CN',
    notificationEnabled: true,
    locationEnabled: true,
    showOnline: true,
};
export const MOCK_TOKEN: AuthToken = {
    accessToken: 'mock_access_token_' + Date.now(),
    refreshToken: 'mock_refresh_token_' + Date.now(),
    expiresAt: Date.now() + 7200000,
};
// --- Mock Users Pool ---
function buildMockUsers(): UserProfile[] {
    const users: UserProfile[] = [];
    for (let i = 0; i < 30; i++) {
        users.push(randomUser(`user_${i + 1}`));
    }
    return users;
}
export const MOCK_USERS: UserProfile[] = buildMockUsers();
// --- Mock Conversations ---
function buildMockConversations(): Conversation[] {
    const convs: Conversation[] = [];
    const msgTexts: string[] = [
        '在吗？', '今天天气真好！', '分享一首歌给你',
        '明天有空吗？', '晚安 🌙', '哈哈，太有趣了',
    ];
    for (let i = 0; i < 10; i++) {
        const u: UserProfile = MOCK_USERS[i];
        const lastMsg: ChatMessage = {
            id: `msg_last_${i}`,
            conversationId: `conv_${i + 1}`,
            senderId: Math.random() > 0.5 ? 'me' : u.id,
            content: MockApi.randomFrom<string>(msgTexts),
            type: 'text',
            timestamp: Date.now() - MockApi.randomBetween(60000, 86400000),
            isRead: Math.random() > 0.5,
        };
        const conv: Conversation = {
            id: `conv_${i + 1}`,
            targetUser: u,
            lastMessage: lastMsg,
            unreadCount: MockApi.randomBetween(0, 5),
            updatedAt: Date.now() - MockApi.randomBetween(0, 3600000),
            isPinned: i < 2,
        };
        convs.push(conv);
    }
    return convs;
}
export const MOCK_CONVERSATIONS: Conversation[] = buildMockConversations();
// --- Mock Messages ---
export function generateMessages(conversationId: string, count: number): ChatMessage[] {
    const texts: string[] = [
        '你好呀', '在干嘛呢', '今天过得怎么样？', '分享一张照片',
        '最近在看什么书？', '一起去喝咖啡吧', '这首歌好好听',
        '周末有什么计划？', '刚看了一部好电影', '晚安，好梦',
    ];
    const msgs: ChatMessage[] = [];
    for (let i = 0; i < count; i++) {
        const msg: ChatMessage = {
            id: `msg_${conversationId}_${i}`,
            conversationId: conversationId,
            senderId: i % 3 === 0 ? 'me' : conversationId.replace('conv_', 'user_'),
            content: texts[i % texts.length],
            type: 'text',
            timestamp: Date.now() - (count - i) * 60000,
            isRead: i < count - 2,
        };
        msgs.push(msg);
    }
    return msgs;
}
// --- Mock Moments ---
function buildMockMoments(): Moment[] {
    const moments: Moment[] = [];
    const contents: string[] = [
        '今天的天空好美', '分享我的旅行日记', '读了一本好书',
        '一个人的下午茶', '深夜食堂', '周末的公园',
        '日落时分的海边', '新学了一道菜', '城市的夜景',
        '清晨的第一杯咖啡',
    ];
    const commentTexts: string[] = ['好好看！', '在哪里呀？', '羡慕', '赞👍', '下次带上我'];
    for (let i = 0; i < 20; i++) {
        const author: UserProfile = MOCK_USERS[i % MOCK_USERS.length];
        const images: string[] = i % 3 === 0 ? [`https://mock.img/moment_${i}.jpg`] : [];
        const comments: MomentComment[] = [];
        const commentCount: number = MockApi.randomBetween(0, 5);
        for (let j = 0; j < commentCount; j++) {
            const comment: MomentComment = {
                id: `comment_${i}_${j}`,
                author: MOCK_USERS[(i + j + 1) % MOCK_USERS.length],
                content: MockApi.randomFrom<string>(commentTexts),
                createdAt: Date.now() - MockApi.randomBetween(0, 86400000),
            };
            comments.push(comment);
        }
        const moment: Moment = {
            id: `moment_${i + 1}`,
            author: author,
            content: MockApi.randomFrom<string>(contents),
            images: images,
            tags: [MockApi.randomFrom<string>(MOCK_TAGS)],
            likes: MockApi.randomBetween(0, 200),
            comments: comments,
            isLiked: Math.random() > 0.7,
            createdAt: Date.now() - MockApi.randomBetween(0, 604800000),
        };
        moments.push(moment);
    }
    return moments;
}
export const MOCK_MOMENTS: Moment[] = buildMockMoments();
// --- Mock Match Profiles ---
function buildMockProfiles(): MatchProfile[] {
    const profiles: MatchProfile[] = [];
    for (let i = 0; i < 8; i++) {
        const u: UserProfile = MOCK_USERS[i];
        const profile: MatchProfile = {
            user: u,
            matchScore: MockApi.randomBetween(60, 99),
            commonTags: u.tags.slice(0, 2),
            distance: MockApi.randomBetween(1, 50),
        };
        profiles.push(profile);
    }
    return profiles;
}
export const MOCK_MATCH_PROFILES: MatchProfile[] = buildMockProfiles();
// --- Mock Location ---
export const MOCK_LOCATION: GeoLocation = {
    latitude: 31.2304,
    longitude: 121.4737,
    city: '上海市',
    district: '浦东新区',
};
// --- Mock Nearby Users ---
function buildNearbyUsers(): NearbyUser[] {
    const result: NearbyUser[] = [];
    const directions: string[] = ['东', '西', '南', '北'];
    for (let i = 0; i < 10; i++) {
        const item: NearbyUser = {
            user: MOCK_USERS[i],
            distance: MockApi.randomBetween(1, 30),
            direction: MockApi.randomFrom<string>(directions),
        };
        result.push(item);
    }
    return result;
}
export const MOCK_NEARBY_USERS: NearbyUser[] = buildNearbyUsers();
// --- Mock Gifts ---
export const MOCK_GIFTS: Gift[] = [
    { id: 'gift_1', name: '小红心', icon: '❤️', price: 1, category: 'basic', animation: 'heart' },
    { id: 'gift_2', name: '玫瑰花', icon: '🌹', price: 5, category: 'basic', animation: 'rose' },
    { id: 'gift_3', name: '星星', icon: '⭐', price: 10, category: 'basic', animation: 'star' },
    { id: 'gift_4', name: '钻石', icon: '💎', price: 50, category: 'premium', animation: 'diamond' },
    { id: 'gift_5', name: '皇冠', icon: '👑', price: 100, category: 'premium', animation: 'crown' },
    { id: 'gift_6', name: '火箭', icon: '🚀', price: 200, category: 'luxury', animation: 'rocket' },
    { id: 'gift_7', name: '城堡', icon: '🏰', price: 500, category: 'luxury', animation: 'castle' },
];
// --- Mock Chat Rooms ---
function buildChatRooms(): ChatRoom[] {
    const rooms: ChatRoom[] = [];
    const names: string[] = ['深夜情感电台', '音乐分享角', '读书会', '旅行俱乐部', '美食天地', '游戏开黑'];
    for (let i = 0; i < 6; i++) {
        const memberCount: number = MockApi.randomBetween(3, 8);
        const members: UserProfile[] = MOCK_USERS.slice(i, i + memberCount);
        const room: ChatRoom = {
            id: `room_${i + 1}`,
            name: MockApi.randomFrom<string>(names),
            owner: MOCK_USERS[i],
            members: members,
            maxMembers: 20,
            topic: MockApi.randomFrom<string>(MOCK_TAGS),
            isLive: Math.random() > 0.5,
            createdAt: Date.now() - MockApi.randomBetween(0, 604800000),
        };
        rooms.push(room);
    }
    return rooms;
}
export const MOCK_CHATROOMS: ChatRoom[] = buildChatRooms();
// --- Mock Stories ---
function buildStories(): Story[] {
    const stories: Story[] = [];
    const contents: string[] = ['美好的一天', '分享心情', '随手拍', '今日 vlog', '晚安世界'];
    const types: ('image' | 'video' | 'text')[] = ['image', 'video', 'text'];
    for (let i = 0; i < 8; i++) {
        const u: UserProfile = MOCK_USERS[i];
        const story: Story = {
            id: `story_${i + 1}`,
            author: u,
            type: types[MockApi.randomBetween(0, 2)],
            content: MockApi.randomFrom<string>(contents),
            mediaUrl: i % 2 === 0 ? `https://mock.img/story_${i}.jpg` : undefined,
            viewers: i + 1 < MOCK_USERS.length ? [MOCK_USERS[i + 1].id] : ['user_1'],
            createdAt: Date.now() - MockApi.randomBetween(0, 72000000),
            expiresAt: Date.now() + MockApi.randomBetween(0, 14400000),
        };
        stories.push(story);
    }
    return stories;
}
export const MOCK_STORIES: Story[] = buildStories();
// --- Mock Games ---
export const MOCK_GAMES: Game[] = [
    { id: 'game_1', name: '真心话大冒险', icon: '🎭', type: 'truth', minPlayers: 2, maxPlayers: 6 },
    { id: 'game_2', name: '你画我猜', icon: '🎨', type: 'draw', minPlayers: 2, maxPlayers: 8 },
    { id: 'game_3', name: '知识问答', icon: '🧠', type: 'quiz', minPlayers: 2, maxPlayers: 10 },
    { id: 'game_4', name: '猜歌名', icon: '🎵', type: 'guess', minPlayers: 2, maxPlayers: 6 },
];
// --- Mock Emoji Packs ---
export const MOCK_EMOJI_PACKS: EmojiPack[] = [
    { id: 'emoji_1', name: '日常表情', icon: '😊', emojis: ['😊', '😂', '🥰', '😎', '🤔', '😴'], isFree: true, price: 0 },
    { id: 'emoji_2', name: '猫咪系列', icon: '🐱', emojis: ['🐱', '😻', '🙀', '😿', '😹', '😾'], isFree: true, price: 0 },
    { id: 'emoji_3', name: '情侣专享', icon: '💕', emojis: ['💕', '💗', '💘', '💝', '💏', '💑'], isFree: false, price: 10 },
    { id: 'emoji_4', name: '鬼马表情', icon: '👻', emojis: ['👻', '🤡', '💀', '👽', '🤖', '🎃'], isFree: false, price: 20 },
];
// --- Mock Notifications ---
export const MOCK_NOTIFICATIONS: PushNotification[] = [
    { id: 'notif_1', title: '新消息', body: '星河漫步 给你发了一条消息', type: 'message', targetId: 'conv_1', isRead: false, createdAt: Date.now() - 60000 },
    { id: 'notif_2', title: '新的匹配', body: '你和一个有趣的灵魂匹配成功！', type: 'match', targetId: 'match_1', isRead: false, createdAt: Date.now() - 120000 },
    { id: 'notif_3', title: '收到礼物', body: '午夜旅人 送了你一朵玫瑰🌹', type: 'gift', targetId: 'gift_tx_1', isRead: true, createdAt: Date.now() - 300000 },
    { id: 'notif_4', title: '动态点赞', body: '温柔暴风 赞了你的动态', type: 'moment', targetId: 'moment_1', isRead: true, createdAt: Date.now() - 600000 },
];
// --- Mock Contact Requests ---
function buildContactRequests(): ContactRequest[] {
    const reqs: ContactRequest[] = [];
    const messages: string[] = ['很高兴认识你', '你的标签很有趣', '我们也喜欢音乐呢'];
    const statuses: ('pending' | 'accepted' | 'rejected')[] = ['pending', 'accepted', 'rejected'];
    for (let i = 0; i < 5; i++) {
        const req: ContactRequest = {
            id: `req_${i + 1}`,
            fromUser: MOCK_USERS[i],
            toUserId: 'me',
            message: MockApi.randomFrom<string>(messages),
            status: statuses[MockApi.randomBetween(0, 2)],
            createdAt: Date.now() - MockApi.randomBetween(0, 604800000),
        };
        reqs.push(req);
    }
    return reqs;
}
export const MOCK_CONTACT_REQUESTS: ContactRequest[] = buildContactRequests();
// --- Hot Search Words ---
export const MOCK_HOT_WORDS: string[] = [
    '深夜情感', '旅行摄影', '音乐推荐', '读书分享', '美食探店',
    '健身打卡', '猫咪日常', '摄影技巧', '独立音乐', '城市漫步',
];
