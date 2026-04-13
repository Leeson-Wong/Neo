if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface BottomNavBar_Params {
    currentIndex?: number;
    unreadCount?: number;
    onTabChange?: (index: number) => void;
    tabs?;
}
interface MatchCard_Params {
    nickname?: string;
    age?: number;
    signature?: string;
    tags?: string[];
    matchScore?: number;
    distance?: number;
    onLike?: () => void;
    onSkip?: () => void;
}
interface ChatListItem_Params {
    nickname?: string;
    lastMessage?: string;
    timeAgo?: string;
    unreadCount?: number;
    isPinned?: boolean;
    isOnline?: boolean;
    onTap?: () => void;
}
interface MomentCard_Params {
    authorName?: string;
    content?: string;
    likes?: number;
    comments?: number;
    timeAgo?: string;
    isLiked?: boolean;
    onLike?: () => void;
    onTap?: () => void;
}
interface Avatar_Params {
    avatar?: string;
    avatarSize?: number;
    isOnline?: boolean;
}
export class Avatar extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__avatar = new SynchedPropertySimpleOneWayPU(params.avatar, this, "avatar");
        this.__avatarSize = new SynchedPropertySimpleOneWayPU(params.avatarSize, this, "avatarSize");
        this.__isOnline = new SynchedPropertySimpleOneWayPU(params.isOnline, this, "isOnline");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Avatar_Params) {
        if (params.avatar === undefined) {
            this.__avatar.set('');
        }
        if (params.avatarSize === undefined) {
            this.__avatarSize.set(40);
        }
        if (params.isOnline === undefined) {
            this.__isOnline.set(false);
        }
    }
    updateStateVars(params: Avatar_Params) {
        this.__avatar.reset(params.avatar);
        this.__avatarSize.reset(params.avatarSize);
        this.__isOnline.reset(params.isOnline);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__avatar.purgeDependencyOnElmtId(rmElmtId);
        this.__avatarSize.purgeDependencyOnElmtId(rmElmtId);
        this.__isOnline.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__avatar.aboutToBeDeleted();
        this.__avatarSize.aboutToBeDeleted();
        this.__isOnline.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __avatar: SynchedPropertySimpleOneWayPU<string>;
    get avatar() {
        return this.__avatar.get();
    }
    set avatar(newValue: string) {
        this.__avatar.set(newValue);
    }
    private __avatarSize: SynchedPropertySimpleOneWayPU<number>;
    get avatarSize() {
        return this.__avatarSize.get();
    }
    set avatarSize(newValue: number) {
        this.__avatarSize.set(newValue);
    }
    private __isOnline: SynchedPropertySimpleOneWayPU<boolean>;
    get isOnline() {
        return this.__isOnline.get();
    }
    set isOnline(newValue: boolean) {
        this.__isOnline.set(newValue);
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.width(this.avatarSize);
            Stack.height(this.avatarSize);
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.avatar.length > 0 ? this.avatar.substring(0, 1) : '?');
            Text.fontSize(this.avatarSize * 0.4);
            Text.fontColor(Color.White);
            Text.width(this.avatarSize);
            Text.height(this.avatarSize);
            Text.borderRadius(this.avatarSize / 2);
            Text.textAlign(TextAlign.Center);
            Text.backgroundColor('#6C5CE7');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isOnline) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Circle.create();
                        Circle.width(12);
                        Circle.height(12);
                        Circle.fill('#00B894');
                        Circle.position({ x: this.avatarSize - 12, y: this.avatarSize - 12 });
                        Circle.border({ width: 2, color: Color.White });
                    }, Circle);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Stack.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
export class MomentCard extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__authorName = new SynchedPropertySimpleOneWayPU(params.authorName, this, "authorName");
        this.__content = new SynchedPropertySimpleOneWayPU(params.content, this, "content");
        this.__likes = new SynchedPropertySimpleOneWayPU(params.likes, this, "likes");
        this.__comments = new SynchedPropertySimpleOneWayPU(params.comments, this, "comments");
        this.__timeAgo = new SynchedPropertySimpleOneWayPU(params.timeAgo, this, "timeAgo");
        this.__isLiked = new SynchedPropertySimpleOneWayPU(params.isLiked, this, "isLiked");
        this.onLike = undefined;
        this.onTap = undefined;
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: MomentCard_Params) {
        if (params.authorName === undefined) {
            this.__authorName.set('');
        }
        if (params.content === undefined) {
            this.__content.set('');
        }
        if (params.likes === undefined) {
            this.__likes.set(0);
        }
        if (params.comments === undefined) {
            this.__comments.set(0);
        }
        if (params.timeAgo === undefined) {
            this.__timeAgo.set('');
        }
        if (params.isLiked === undefined) {
            this.__isLiked.set(false);
        }
        if (params.onLike !== undefined) {
            this.onLike = params.onLike;
        }
        if (params.onTap !== undefined) {
            this.onTap = params.onTap;
        }
    }
    updateStateVars(params: MomentCard_Params) {
        this.__authorName.reset(params.authorName);
        this.__content.reset(params.content);
        this.__likes.reset(params.likes);
        this.__comments.reset(params.comments);
        this.__timeAgo.reset(params.timeAgo);
        this.__isLiked.reset(params.isLiked);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__authorName.purgeDependencyOnElmtId(rmElmtId);
        this.__content.purgeDependencyOnElmtId(rmElmtId);
        this.__likes.purgeDependencyOnElmtId(rmElmtId);
        this.__comments.purgeDependencyOnElmtId(rmElmtId);
        this.__timeAgo.purgeDependencyOnElmtId(rmElmtId);
        this.__isLiked.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__authorName.aboutToBeDeleted();
        this.__content.aboutToBeDeleted();
        this.__likes.aboutToBeDeleted();
        this.__comments.aboutToBeDeleted();
        this.__timeAgo.aboutToBeDeleted();
        this.__isLiked.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __authorName: SynchedPropertySimpleOneWayPU<string>;
    get authorName() {
        return this.__authorName.get();
    }
    set authorName(newValue: string) {
        this.__authorName.set(newValue);
    }
    private __content: SynchedPropertySimpleOneWayPU<string>;
    get content() {
        return this.__content.get();
    }
    set content(newValue: string) {
        this.__content.set(newValue);
    }
    private __likes: SynchedPropertySimpleOneWayPU<number>;
    get likes() {
        return this.__likes.get();
    }
    set likes(newValue: number) {
        this.__likes.set(newValue);
    }
    private __comments: SynchedPropertySimpleOneWayPU<number>;
    get comments() {
        return this.__comments.get();
    }
    set comments(newValue: number) {
        this.__comments.set(newValue);
    }
    private __timeAgo: SynchedPropertySimpleOneWayPU<string>;
    get timeAgo() {
        return this.__timeAgo.get();
    }
    set timeAgo(newValue: string) {
        this.__timeAgo.set(newValue);
    }
    private __isLiked: SynchedPropertySimpleOneWayPU<boolean>;
    get isLiked() {
        return this.__isLiked.get();
    }
    set isLiked(newValue: boolean) {
        this.__isLiked.set(newValue);
    }
    private onLike?: () => void;
    private onTap?: () => void;
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.padding(16);
            Column.backgroundColor(Color.White);
            Column.borderRadius(12);
            Column.width('100%');
            Column.onClick(() => this.onTap?.());
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ right: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.authorName);
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#2D3436');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.timeAgo);
            Text.fontSize(11);
            Text.fontColor('#B2BEC3');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.content);
            Text.fontSize(14);
            Text.fontColor('#636E72');
            Text.margin({ top: 8 });
            Text.maxLines(3);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.margin({ top: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.onClick(() => this.onLike?.());
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.isLiked ? '❤️' : '🤍');
            Text.fontSize(14);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(` ${this.likes}`);
            Text.fontSize(12);
            Text.fontColor('#636E72');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.margin({ left: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('💬');
            Text.fontSize(14);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(` ${this.comments}`);
            Text.fontSize(12);
            Text.fontColor('#636E72');
        }, Text);
        Text.pop();
        Row.pop();
        Row.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
export class ChatListItem extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__nickname = new SynchedPropertySimpleOneWayPU(params.nickname, this, "nickname");
        this.__lastMessage = new SynchedPropertySimpleOneWayPU(params.lastMessage, this, "lastMessage");
        this.__timeAgo = new SynchedPropertySimpleOneWayPU(params.timeAgo, this, "timeAgo");
        this.__unreadCount = new SynchedPropertySimpleOneWayPU(params.unreadCount, this, "unreadCount");
        this.__isPinned = new SynchedPropertySimpleOneWayPU(params.isPinned, this, "isPinned");
        this.__isOnline = new SynchedPropertySimpleOneWayPU(params.isOnline, this, "isOnline");
        this.onTap = undefined;
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ChatListItem_Params) {
        if (params.nickname === undefined) {
            this.__nickname.set('');
        }
        if (params.lastMessage === undefined) {
            this.__lastMessage.set('');
        }
        if (params.timeAgo === undefined) {
            this.__timeAgo.set('');
        }
        if (params.unreadCount === undefined) {
            this.__unreadCount.set(0);
        }
        if (params.isPinned === undefined) {
            this.__isPinned.set(false);
        }
        if (params.isOnline === undefined) {
            this.__isOnline.set(false);
        }
        if (params.onTap !== undefined) {
            this.onTap = params.onTap;
        }
    }
    updateStateVars(params: ChatListItem_Params) {
        this.__nickname.reset(params.nickname);
        this.__lastMessage.reset(params.lastMessage);
        this.__timeAgo.reset(params.timeAgo);
        this.__unreadCount.reset(params.unreadCount);
        this.__isPinned.reset(params.isPinned);
        this.__isOnline.reset(params.isOnline);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__nickname.purgeDependencyOnElmtId(rmElmtId);
        this.__lastMessage.purgeDependencyOnElmtId(rmElmtId);
        this.__timeAgo.purgeDependencyOnElmtId(rmElmtId);
        this.__unreadCount.purgeDependencyOnElmtId(rmElmtId);
        this.__isPinned.purgeDependencyOnElmtId(rmElmtId);
        this.__isOnline.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__nickname.aboutToBeDeleted();
        this.__lastMessage.aboutToBeDeleted();
        this.__timeAgo.aboutToBeDeleted();
        this.__unreadCount.aboutToBeDeleted();
        this.__isPinned.aboutToBeDeleted();
        this.__isOnline.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __nickname: SynchedPropertySimpleOneWayPU<string>;
    get nickname() {
        return this.__nickname.get();
    }
    set nickname(newValue: string) {
        this.__nickname.set(newValue);
    }
    private __lastMessage: SynchedPropertySimpleOneWayPU<string>;
    get lastMessage() {
        return this.__lastMessage.get();
    }
    set lastMessage(newValue: string) {
        this.__lastMessage.set(newValue);
    }
    private __timeAgo: SynchedPropertySimpleOneWayPU<string>;
    get timeAgo() {
        return this.__timeAgo.get();
    }
    set timeAgo(newValue: string) {
        this.__timeAgo.set(newValue);
    }
    private __unreadCount: SynchedPropertySimpleOneWayPU<number>;
    get unreadCount() {
        return this.__unreadCount.get();
    }
    set unreadCount(newValue: number) {
        this.__unreadCount.set(newValue);
    }
    private __isPinned: SynchedPropertySimpleOneWayPU<boolean>;
    get isPinned() {
        return this.__isPinned.get();
    }
    set isPinned(newValue: boolean) {
        this.__isPinned.set(newValue);
    }
    private __isOnline: SynchedPropertySimpleOneWayPU<boolean>;
    get isOnline() {
        return this.__isOnline.get();
    }
    set isOnline(newValue: boolean) {
        this.__isOnline.set(newValue);
    }
    private onTap?: () => void;
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.padding({ left: 16, right: 16, top: 12, bottom: 12 });
            Row.backgroundColor(this.isPinned ? '#F8F9FA' : Color.White);
            Row.width('100%');
            Row.onClick(() => this.onTap?.());
        }, Row);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new Avatar(this, { avatar: this.nickname, avatarSize: 48, isOnline: this.isOnline }, undefined, elmtId, () => { }, { page: "examples/soul-app/entry/src/main/ets/components/CommonComponents.ets", line: 108, col: 7 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            avatar: this.nickname,
                            avatarSize: 48,
                            isOnline: this.isOnline
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        avatar: this.nickname, avatarSize: 48, isOnline: this.isOnline
                    });
                }
            }, { name: "Avatar" });
        }
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.nickname);
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#2D3436');
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.lastMessage);
            Text.fontSize(13);
            Text.fontColor('#B2BEC3');
            Text.margin({ top: 4 });
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.End);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.timeAgo);
            Text.fontSize(11);
            Text.fontColor('#B2BEC3');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.unreadCount > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(`${this.unreadCount}`);
                        Text.fontSize(10);
                        Text.fontColor(Color.White);
                        Text.backgroundColor('#FF6B6B');
                        Text.borderRadius(10);
                        Text.padding({ left: 6, right: 6, top: 2, bottom: 2 });
                        Text.margin({ top: 4 });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Row.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
export class MatchCard extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__nickname = new SynchedPropertySimpleOneWayPU(params.nickname, this, "nickname");
        this.__age = new SynchedPropertySimpleOneWayPU(params.age, this, "age");
        this.__signature = new SynchedPropertySimpleOneWayPU(params.signature, this, "signature");
        this.__tags = new SynchedPropertyObjectOneWayPU(params.tags, this, "tags");
        this.__matchScore = new SynchedPropertySimpleOneWayPU(params.matchScore, this, "matchScore");
        this.__distance = new SynchedPropertySimpleOneWayPU(params.distance, this, "distance");
        this.onLike = undefined;
        this.onSkip = undefined;
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: MatchCard_Params) {
        if (params.nickname === undefined) {
            this.__nickname.set('');
        }
        if (params.age === undefined) {
            this.__age.set(0);
        }
        if (params.signature === undefined) {
            this.__signature.set('');
        }
        if (params.tags === undefined) {
            this.__tags.set([]);
        }
        if (params.matchScore === undefined) {
            this.__matchScore.set(0);
        }
        if (params.distance === undefined) {
            this.__distance.set(0);
        }
        if (params.onLike !== undefined) {
            this.onLike = params.onLike;
        }
        if (params.onSkip !== undefined) {
            this.onSkip = params.onSkip;
        }
    }
    updateStateVars(params: MatchCard_Params) {
        this.__nickname.reset(params.nickname);
        this.__age.reset(params.age);
        this.__signature.reset(params.signature);
        this.__tags.reset(params.tags);
        this.__matchScore.reset(params.matchScore);
        this.__distance.reset(params.distance);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__nickname.purgeDependencyOnElmtId(rmElmtId);
        this.__age.purgeDependencyOnElmtId(rmElmtId);
        this.__signature.purgeDependencyOnElmtId(rmElmtId);
        this.__tags.purgeDependencyOnElmtId(rmElmtId);
        this.__matchScore.purgeDependencyOnElmtId(rmElmtId);
        this.__distance.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__nickname.aboutToBeDeleted();
        this.__age.aboutToBeDeleted();
        this.__signature.aboutToBeDeleted();
        this.__tags.aboutToBeDeleted();
        this.__matchScore.aboutToBeDeleted();
        this.__distance.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __nickname: SynchedPropertySimpleOneWayPU<string>;
    get nickname() {
        return this.__nickname.get();
    }
    set nickname(newValue: string) {
        this.__nickname.set(newValue);
    }
    private __age: SynchedPropertySimpleOneWayPU<number>;
    get age() {
        return this.__age.get();
    }
    set age(newValue: number) {
        this.__age.set(newValue);
    }
    private __signature: SynchedPropertySimpleOneWayPU<string>;
    get signature() {
        return this.__signature.get();
    }
    set signature(newValue: string) {
        this.__signature.set(newValue);
    }
    private __tags: SynchedPropertySimpleOneWayPU<string[]>;
    get tags() {
        return this.__tags.get();
    }
    set tags(newValue: string[]) {
        this.__tags.set(newValue);
    }
    private __matchScore: SynchedPropertySimpleOneWayPU<number>;
    get matchScore() {
        return this.__matchScore.get();
    }
    set matchScore(newValue: number) {
        this.__matchScore.set(newValue);
    }
    private __distance: SynchedPropertySimpleOneWayPU<number>;
    get distance() {
        return this.__distance.get();
    }
    set distance(newValue: number) {
        this.__distance.set(newValue);
    }
    private onLike?: () => void;
    private onSkip?: () => void;
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.backgroundColor(Color.White);
            Column.borderRadius(16);
            Column.shadow({ radius: 8, color: 'rgba(0,0,0,0.1)', offsetY: 2 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Profile area
            Stack.create();
            // Profile area
            Stack.width('100%');
            // Profile area
            Stack.height(300);
            // Profile area
            Stack.linearGradient({
                direction: GradientDirection.Bottom,
                colors: [['#6C5CE7', 0.0], ['#A29BFE', 1.0]]
            });
            // Profile area
            Stack.borderRadius({ topLeft: 16, topRight: 16 });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.nickname);
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(Color.White);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`${this.age}岁`);
            Text.fontSize(16);
            Text.fontColor('rgba(255,255,255,0.8)');
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        // Profile area
        Stack.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.padding(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.signature);
            Text.fontSize(14);
            Text.fontColor('#636E72');
            Text.margin({ top: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Tags
            Flex.create({ wrap: FlexWrap.Wrap });
            // Tags
            Flex.margin({ top: 8 });
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const tag = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(`# ${tag}`);
                    Text.fontSize(12);
                    Text.fontColor('#6C5CE7');
                    Text.backgroundColor('#F0EDFF');
                    Text.borderRadius(12);
                    Text.padding({ left: 8, right: 8, top: 4, bottom: 4 });
                    Text.margin({ right: 6, top: 6 });
                }, Text);
                Text.pop();
            };
            this.forEachUpdateFunction(elmtId, this.tags, forEachItemGenFunction);
        }, ForEach);
        ForEach.pop();
        // Tags
        Flex.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.margin({ top: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`匹配度 ${this.matchScore}%`);
            Text.fontSize(12);
            Text.fontColor('#00B894');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.distance > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(` · ${this.distance}km`);
                        Text.fontSize(12);
                        Text.fontColor('#B2BEC3');
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Action buttons
            Row.create();
            // Action buttons
            Row.width('100%');
            // Action buttons
            Row.justifyContent(FlexAlign.SpaceEvenly);
            // Action buttons
            Row.margin({ top: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithChild();
            Button.width(56);
            Button.height(56);
            Button.borderRadius(28);
            Button.backgroundColor('#FFF0F0');
            Button.onClick(() => this.onSkip?.());
        }, Button);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('✕');
            Text.fontSize(24);
            Text.fontColor('#FF6B6B');
        }, Text);
        Text.pop();
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithChild();
            Button.width(64);
            Button.height(64);
            Button.borderRadius(32);
            Button.backgroundColor('#6C5CE7');
            Button.onClick(() => this.onLike?.());
        }, Button);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('♥');
            Text.fontSize(24);
            Text.fontColor(Color.White);
        }, Text);
        Text.pop();
        Button.pop();
        // Action buttons
        Row.pop();
        Column.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
export class BottomNavBar extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__currentIndex = new SynchedPropertySimpleOneWayPU(params.currentIndex, this, "currentIndex");
        this.__unreadCount = new SynchedPropertySimpleOneWayPU(params.unreadCount, this, "unreadCount");
        this.onTabChange = undefined;
        this.tabs = ['探索', '消息', '匹配', '我的'];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: BottomNavBar_Params) {
        if (params.currentIndex === undefined) {
            this.__currentIndex.set(0);
        }
        if (params.unreadCount === undefined) {
            this.__unreadCount.set(0);
        }
        if (params.onTabChange !== undefined) {
            this.onTabChange = params.onTabChange;
        }
        if (params.tabs !== undefined) {
            this.tabs = params.tabs;
        }
    }
    updateStateVars(params: BottomNavBar_Params) {
        this.__currentIndex.reset(params.currentIndex);
        this.__unreadCount.reset(params.unreadCount);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__currentIndex.purgeDependencyOnElmtId(rmElmtId);
        this.__unreadCount.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__currentIndex.aboutToBeDeleted();
        this.__unreadCount.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __currentIndex: SynchedPropertySimpleOneWayPU<number>;
    get currentIndex() {
        return this.__currentIndex.get();
    }
    set currentIndex(newValue: number) {
        this.__currentIndex.set(newValue);
    }
    private __unreadCount: SynchedPropertySimpleOneWayPU<number>;
    get unreadCount() {
        return this.__unreadCount.get();
    }
    set unreadCount(newValue: number) {
        this.__unreadCount.set(newValue);
    }
    private onTabChange?: (index: number) => void;
    private tabs;
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.height(56);
            Row.backgroundColor(Color.White);
            Row.border({ width: { top: 0.5 }, color: '#E9ECEF' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, index: number) => {
                const tab = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.layoutWeight(1);
                    Column.height(56);
                    Column.justifyContent(FlexAlign.Center);
                    Column.onClick(() => this.onTabChange?.(index));
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(tab);
                    Text.fontSize(12);
                    Text.fontColor(index === this.currentIndex ? '#6C5CE7' : '#B2BEC3');
                    Text.fontWeight(index === this.currentIndex ? FontWeight.Bold : FontWeight.Normal);
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    If.create();
                    if (index === 1 && this.unreadCount > 0) {
                        this.ifElseBranchUpdateFunction(0, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Badge.create({
                                    count: this.unreadCount,
                                    maxCount: 99,
                                    style: { fontSize: 10, badgeSize: 16, badgeColor: '#FF6B6B' }
                                });
                            }, Badge);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create('');
                                Text.width(1);
                                Text.height(1);
                            }, Text);
                            Text.pop();
                            Badge.pop();
                        });
                    }
                    else {
                        this.ifElseBranchUpdateFunction(1, () => {
                        });
                    }
                }, If);
                If.pop();
                Column.pop();
            };
            this.forEachUpdateFunction(elmtId, this.tabs, forEachItemGenFunction, undefined, true, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
