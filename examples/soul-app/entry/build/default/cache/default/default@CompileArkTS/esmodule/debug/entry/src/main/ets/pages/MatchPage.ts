if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface MatchPage_Params {
    profiles?: MatchProfile[];
    currentIndex?: number;
}
import { serviceManager } from "@normalized:N&&&neo/Index&0.0.1";
import type { MatchService } from '../services/business/MatchService';
import type { MatchProfile } from '../data/Models';
import { MatchCard } from "@normalized:N&&&entry/src/main/ets/components/CommonComponents&";
import promptAction from "@ohos:promptAction";
export class MatchPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__profiles = new ObservedPropertyObjectPU([], this, "profiles");
        this.__currentIndex = new ObservedPropertySimplePU(0, this, "currentIndex");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: MatchPage_Params) {
        if (params.profiles !== undefined) {
            this.profiles = params.profiles;
        }
        if (params.currentIndex !== undefined) {
            this.currentIndex = params.currentIndex;
        }
    }
    updateStateVars(params: MatchPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__profiles.purgeDependencyOnElmtId(rmElmtId);
        this.__currentIndex.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__profiles.aboutToBeDeleted();
        this.__currentIndex.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __profiles: ObservedPropertyObjectPU<MatchProfile[]>;
    get profiles() {
        return this.__profiles.get();
    }
    set profiles(newValue: MatchProfile[]) {
        this.__profiles.set(newValue);
    }
    private __currentIndex: ObservedPropertySimplePU<number>;
    get currentIndex() {
        return this.__currentIndex.get();
    }
    set currentIndex(newValue: number) {
        this.__currentIndex.set(newValue);
    }
    aboutToAppear(): void {
        this.loadData();
    }
    async loadData(): Promise<void> {
        const matchSvc = serviceManager.get<MatchService>('MatchService');
        if (matchSvc) {
            this.profiles = await matchSvc.getRecommendations();
            this.currentIndex = 0;
        }
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F8F9FA');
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
            Text.create('匹配');
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#2D3436');
        }, Text);
        Text.pop();
        // Header
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.profiles.length > 0 && this.currentIndex < this.profiles.length) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // Swipeable card stack
                        Stack.create();
                        // Swipeable card stack
                        Stack.width('90%');
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        // Next card (background)
                        if (this.currentIndex + 1 < this.profiles.length) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    __Common__.create();
                                    __Common__.scale({ x: 0.95, y: 0.95 });
                                    __Common__.opacity(0.6);
                                }, __Common__);
                                {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        if (isInitialRender) {
                                            let componentCall = new MatchCard(this, {
                                                nickname: this.profiles[this.currentIndex + 1].user.nickname,
                                                age: this.profiles[this.currentIndex + 1].user.age,
                                                signature: this.profiles[this.currentIndex + 1].user.signature,
                                                tags: this.profiles[this.currentIndex + 1].user.tags,
                                                matchScore: this.profiles[this.currentIndex + 1].matchScore,
                                                distance: this.profiles[this.currentIndex + 1].distance ?? 0,
                                            }, undefined, elmtId, () => { }, { page: "examples/soul-app/entry/src/main/ets/pages/MatchPage.ets", line: 43, col: 15 });
                                            ViewPU.create(componentCall);
                                            let paramsLambda = () => {
                                                return {
                                                    nickname: this.profiles[this.currentIndex + 1].user.nickname,
                                                    age: this.profiles[this.currentIndex + 1].user.age,
                                                    signature: this.profiles[this.currentIndex + 1].user.signature,
                                                    tags: this.profiles[this.currentIndex + 1].user.tags,
                                                    matchScore: this.profiles[this.currentIndex + 1].matchScore,
                                                    distance: this.profiles[this.currentIndex + 1].distance ?? 0
                                                };
                                            };
                                            componentCall.paramsGenerator_ = paramsLambda;
                                        }
                                        else {
                                            this.updateStateVarsOfChildByElmtId(elmtId, {
                                                nickname: this.profiles[this.currentIndex + 1].user.nickname,
                                                age: this.profiles[this.currentIndex + 1].user.age,
                                                signature: this.profiles[this.currentIndex + 1].user.signature,
                                                tags: this.profiles[this.currentIndex + 1].user.tags,
                                                matchScore: this.profiles[this.currentIndex + 1].matchScore,
                                                distance: this.profiles[this.currentIndex + 1].distance ?? 0
                                            });
                                        }
                                    }, { name: "MatchCard" });
                                }
                                __Common__.pop();
                            });
                        }
                        // Current card
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new 
                                // Current card
                                MatchCard(this, {
                                    nickname: this.profiles[this.currentIndex].user.nickname,
                                    age: this.profiles[this.currentIndex].user.age,
                                    signature: this.profiles[this.currentIndex].user.signature,
                                    tags: this.profiles[this.currentIndex].user.tags,
                                    matchScore: this.profiles[this.currentIndex].matchScore,
                                    distance: this.profiles[this.currentIndex].distance ?? 0,
                                    onLike: async () => {
                                        const matchSvc = serviceManager.get<MatchService>('MatchService');
                                        const userId = this.profiles[this.currentIndex].user.id;
                                        if (matchSvc) {
                                            const matched = await matchSvc.like(userId);
                                            if (matched) {
                                                promptAction.showToast({ message: '匹配成功！🎉' });
                                            }
                                        }
                                        this.currentIndex++;
                                    },
                                    onSkip: async () => {
                                        const matchSvc = serviceManager.get<MatchService>('MatchService');
                                        if (matchSvc) {
                                            await matchSvc.skip(this.profiles[this.currentIndex].user.id);
                                        }
                                        this.currentIndex++;
                                    },
                                }, undefined, elmtId, () => { }, { page: "examples/soul-app/entry/src/main/ets/pages/MatchPage.ets", line: 56, col: 13 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        nickname: this.profiles[this.currentIndex].user.nickname,
                                        age: this.profiles[this.currentIndex].user.age,
                                        signature: this.profiles[this.currentIndex].user.signature,
                                        tags: this.profiles[this.currentIndex].user.tags,
                                        matchScore: this.profiles[this.currentIndex].matchScore,
                                        distance: this.profiles[this.currentIndex].distance ?? 0,
                                        onLike: async () => {
                                            const matchSvc = serviceManager.get<MatchService>('MatchService');
                                            const userId = this.profiles[this.currentIndex].user.id;
                                            if (matchSvc) {
                                                const matched = await matchSvc.like(userId);
                                                if (matched) {
                                                    promptAction.showToast({ message: '匹配成功！🎉' });
                                                }
                                            }
                                            this.currentIndex++;
                                        },
                                        onSkip: async () => {
                                            const matchSvc = serviceManager.get<MatchService>('MatchService');
                                            if (matchSvc) {
                                                await matchSvc.skip(this.profiles[this.currentIndex].user.id);
                                            }
                                            this.currentIndex++;
                                        }
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    nickname: this.profiles[this.currentIndex].user.nickname,
                                    age: this.profiles[this.currentIndex].user.age,
                                    signature: this.profiles[this.currentIndex].user.signature,
                                    tags: this.profiles[this.currentIndex].user.tags,
                                    matchScore: this.profiles[this.currentIndex].matchScore,
                                    distance: this.profiles[this.currentIndex].distance ?? 0
                                });
                            }
                        }, { name: "MatchCard" });
                    }
                    // Swipeable card stack
                    Stack.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // No more cards
                        Column.create();
                        // No more cards
                        Column.layoutWeight(1);
                        // No more cards
                        Column.justifyContent(FlexAlign.Center);
                        // No more cards
                        Column.width('100%');
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('暂无更多推荐');
                        Text.fontSize(16);
                        Text.fontColor('#B2BEC3');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('刷新推荐');
                        Button.backgroundColor('#6C5CE7');
                        Button.margin({ top: 16 });
                        Button.onClick(() => this.loadData());
                    }, Button);
                    Button.pop();
                    // No more cards
                    Column.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
