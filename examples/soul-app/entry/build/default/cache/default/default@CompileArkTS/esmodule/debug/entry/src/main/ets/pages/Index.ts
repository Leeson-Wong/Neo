if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Index_Params {
    currentTab?: number;
    unreadCount?: number;
}
import { serviceManager } from "@normalized:N&&&neo/Index&0.0.1";
import type { IMService } from '../services/business/IMService';
import { BottomNavBar } from "@normalized:N&&&entry/src/main/ets/components/CommonComponents&";
import { ExplorePage } from "@normalized:N&&&entry/src/main/ets/pages/ExplorePage&";
import { ChatListPage } from "@normalized:N&&&entry/src/main/ets/pages/ChatListPage&";
import { MatchPage } from "@normalized:N&&&entry/src/main/ets/pages/MatchPage&";
import { ProfilePage } from "@normalized:N&&&entry/src/main/ets/pages/ProfilePage&";
class Index extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__currentTab = new ObservedPropertySimplePU(0, this, "currentTab");
        this.__unreadCount = new ObservedPropertySimplePU(0, this, "unreadCount");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Index_Params) {
        if (params.currentTab !== undefined) {
            this.currentTab = params.currentTab;
        }
        if (params.unreadCount !== undefined) {
            this.unreadCount = params.unreadCount;
        }
    }
    updateStateVars(params: Index_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__currentTab.purgeDependencyOnElmtId(rmElmtId);
        this.__unreadCount.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__currentTab.aboutToBeDeleted();
        this.__unreadCount.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __currentTab: ObservedPropertySimplePU<number>;
    get currentTab() {
        return this.__currentTab.get();
    }
    set currentTab(newValue: number) {
        this.__currentTab.set(newValue);
    }
    private __unreadCount: ObservedPropertySimplePU<number>;
    get unreadCount() {
        return this.__unreadCount.get();
    }
    set unreadCount(newValue: number) {
        this.__unreadCount.set(newValue);
    }
    aboutToAppear(): void {
        const imSvc = serviceManager.get<IMService>('IMService');
        if (imSvc) {
            this.unreadCount = imSvc.getTotalUnread();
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
            // Tab content
            Stack.create();
            // Tab content
            Stack.layoutWeight(1);
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.currentTab === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new ExplorePage(this, {}, undefined, elmtId, () => { }, { page: "examples/soul-app/entry/src/main/ets/pages/Index.ets", line: 28, col: 11 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {};
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {});
                            }
                        }, { name: "ExplorePage" });
                    }
                });
            }
            else if (this.currentTab === 1) {
                this.ifElseBranchUpdateFunction(1, () => {
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new ChatListPage(this, {}, undefined, elmtId, () => { }, { page: "examples/soul-app/entry/src/main/ets/pages/Index.ets", line: 30, col: 11 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {};
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {});
                            }
                        }, { name: "ChatListPage" });
                    }
                });
            }
            else if (this.currentTab === 2) {
                this.ifElseBranchUpdateFunction(2, () => {
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new MatchPage(this, {}, undefined, elmtId, () => { }, { page: "examples/soul-app/entry/src/main/ets/pages/Index.ets", line: 32, col: 11 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {};
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {});
                            }
                        }, { name: "MatchPage" });
                    }
                });
            }
            else {
                this.ifElseBranchUpdateFunction(3, () => {
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new ProfilePage(this, {}, undefined, elmtId, () => { }, { page: "examples/soul-app/entry/src/main/ets/pages/Index.ets", line: 34, col: 11 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {};
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {});
                            }
                        }, { name: "ProfilePage" });
                    }
                });
            }
        }, If);
        If.pop();
        // Tab content
        Stack.pop();
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new BottomNavBar(this, {
                        currentIndex: this.currentTab,
                        unreadCount: this.unreadCount,
                        onTabChange: (index: number) => {
                            this.currentTab = index;
                        }
                    }, undefined, elmtId, () => { }, { page: "examples/soul-app/entry/src/main/ets/pages/Index.ets", line: 39, col: 7 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            currentIndex: this.currentTab,
                            unreadCount: this.unreadCount,
                            onTabChange: (index: number) => {
                                this.currentTab = index;
                            }
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        currentIndex: this.currentTab,
                        unreadCount: this.unreadCount
                    });
                }
            }, { name: "BottomNavBar" });
        }
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "Index";
    }
}
registerNamedRoute(() => new Index(undefined, {}), "", { bundleName: "com.neo.framework", moduleName: "entry", pagePath: "pages/Index", pageFullPath: "examples/soul-app/entry/src/main/ets/pages/Index", integratedHsp: "false", moduleType: "followWithHap" });
