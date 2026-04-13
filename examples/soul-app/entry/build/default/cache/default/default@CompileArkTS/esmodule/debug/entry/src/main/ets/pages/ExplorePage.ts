if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ExplorePage_Params {
    moments?: Moment[];
    nearbyUsers?: NearbyUser[];
    showNearby?: boolean;
    momentSvc?: MomentService;
}
import { serviceManager } from "@normalized:N&&&neo/Index&0.0.1";
import type { MomentService } from '../services/business/MomentService';
import type { LocationService } from '../services/business/LocationService';
import type { Moment, NearbyUser } from '../data/Models';
import { MomentCard } from "@normalized:N&&&entry/src/main/ets/components/CommonComponents&";
import router from "@ohos:router";
export class ExplorePage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__moments = new ObservedPropertyObjectPU([], this, "moments");
        this.__nearbyUsers = new ObservedPropertyObjectPU([], this, "nearbyUsers");
        this.__showNearby = new ObservedPropertySimplePU(false, this, "showNearby");
        this.momentSvc = undefined;
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ExplorePage_Params) {
        if (params.moments !== undefined) {
            this.moments = params.moments;
        }
        if (params.nearbyUsers !== undefined) {
            this.nearbyUsers = params.nearbyUsers;
        }
        if (params.showNearby !== undefined) {
            this.showNearby = params.showNearby;
        }
        if (params.momentSvc !== undefined) {
            this.momentSvc = params.momentSvc;
        }
    }
    updateStateVars(params: ExplorePage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__moments.purgeDependencyOnElmtId(rmElmtId);
        this.__nearbyUsers.purgeDependencyOnElmtId(rmElmtId);
        this.__showNearby.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__moments.aboutToBeDeleted();
        this.__nearbyUsers.aboutToBeDeleted();
        this.__showNearby.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __moments: ObservedPropertyObjectPU<Moment[]>;
    get moments() {
        return this.__moments.get();
    }
    set moments(newValue: Moment[]) {
        this.__moments.set(newValue);
    }
    private __nearbyUsers: ObservedPropertyObjectPU<NearbyUser[]>;
    get nearbyUsers() {
        return this.__nearbyUsers.get();
    }
    set nearbyUsers(newValue: NearbyUser[]) {
        this.__nearbyUsers.set(newValue);
    }
    private __showNearby: ObservedPropertySimplePU<boolean>;
    get showNearby() {
        return this.__showNearby.get();
    }
    set showNearby(newValue: boolean) {
        this.__showNearby.set(newValue);
    }
    private momentSvc?: MomentService;
    aboutToAppear(): void {
        this.momentSvc = serviceManager.get<MomentService>('MomentService');
        this.loadData();
    }
    async loadData(): Promise<void> {
        if (this.momentSvc) {
            this.moments = await this.momentSvc.getFeed(1);
        }
        const locSvc = serviceManager.get<LocationService>('LocationService');
        if (locSvc) {
            this.nearbyUsers = await locSvc.getNearbyUsers();
        }
    }
    private formatTime(ts: number): string {
        const diff = Date.now() - ts;
        if (diff < 3600000)
            return `${Math.floor(diff / 60000)}分钟前`;
        if (diff < 86400000)
            return `${Math.floor(diff / 3600000)}小时前`;
        return `${Math.floor(diff / 86400000)}天前`;
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.scrollBar(BarState.Off);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Header
            Row.create();
            // Header
            Row.width('100%');
            // Header
            Row.padding({ left: 16, right: 16, top: 16, bottom: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('探索');
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#2D3436');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.showNearby ? '动态' : '附近');
            Text.fontSize(14);
            Text.fontColor('#6C5CE7');
            Text.padding({ left: 12, right: 12, top: 6, bottom: 6 });
            Text.backgroundColor('#F0EDFF');
            Text.borderRadius(16);
            Text.onClick(() => { this.showNearby = !this.showNearby; });
        }, Text);
        Text.pop();
        // Header
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showNearby) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // Nearby users
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.width('100%');
                                Row.padding(16);
                                Row.backgroundColor(Color.White);
                                Row.borderRadius(12);
                                Row.margin({ top: 8, left: 16, right: 16 });
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(item.user.nickname);
                                Text.fontSize(14);
                                Text.fontColor('#2D3436');
                                Text.layoutWeight(1);
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(`${item.distance}km · ${item.direction}`);
                                Text.fontSize(12);
                                Text.fontColor('#B2BEC3');
                            }, Text);
                            Text.pop();
                            Row.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.nearbyUsers, forEachItemGenFunction);
                    }, ForEach);
                    // Nearby users
                    ForEach.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // Moments feed
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const moment = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                __Common__.create();
                                __Common__.margin({ top: 8, left: 16, right: 16 });
                            }, __Common__);
                            {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    if (isInitialRender) {
                                        let componentCall = new MomentCard(this, {
                                            authorName: moment.author.nickname,
                                            content: moment.content,
                                            likes: moment.likes,
                                            comments: moment.comments.length,
                                            timeAgo: this.formatTime(moment.createdAt),
                                            isLiked: moment.isLiked,
                                            onLike: () => {
                                                this.momentSvc?.like(moment.id);
                                                this.loadData();
                                            },
                                            onTap: () => {
                                                router.pushUrl({ url: `pages/MomentDetailPage`, params: { momentId: moment.id } });
                                            },
                                        }, undefined, elmtId, () => { }, { page: "examples/soul-app/entry/src/main/ets/pages/ExplorePage.ets", line: 82, col: 13 });
                                        ViewPU.create(componentCall);
                                        let paramsLambda = () => {
                                            return {
                                                authorName: moment.author.nickname,
                                                content: moment.content,
                                                likes: moment.likes,
                                                comments: moment.comments.length,
                                                timeAgo: this.formatTime(moment.createdAt),
                                                isLiked: moment.isLiked,
                                                onLike: () => {
                                                    this.momentSvc?.like(moment.id);
                                                    this.loadData();
                                                },
                                                onTap: () => {
                                                    router.pushUrl({ url: `pages/MomentDetailPage`, params: { momentId: moment.id } });
                                                }
                                            };
                                        };
                                        componentCall.paramsGenerator_ = paramsLambda;
                                    }
                                    else {
                                        this.updateStateVarsOfChildByElmtId(elmtId, {
                                            authorName: moment.author.nickname,
                                            content: moment.content,
                                            likes: moment.likes,
                                            comments: moment.comments.length,
                                            timeAgo: this.formatTime(moment.createdAt),
                                            isLiked: moment.isLiked
                                        });
                                    }
                                }, { name: "MomentCard" });
                            }
                            __Common__.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.moments, forEachItemGenFunction);
                    }, ForEach);
                    // Moments feed
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Bottom spacer
            Text.create('');
            // Bottom spacer
            Text.height(20);
        }, Text);
        // Bottom spacer
        Text.pop();
        Column.pop();
        Scroll.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
