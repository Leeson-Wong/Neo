if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface SearchPage_Params {
    query?: string;
    hotWords?: string[];
    users?: UserProfile[];
    moments?: Moment[];
    hasSearched?: boolean;
}
import { serviceManager } from "@normalized:N&&&neo/Index&0.0.1";
import type { SearchService } from '../services/feature/SearchService';
import type { UserProfile, Moment } from '../data/Models';
import router from "@ohos:router";
class SearchPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__query = new ObservedPropertySimplePU('', this, "query");
        this.__hotWords = new ObservedPropertyObjectPU([], this, "hotWords");
        this.__users = new ObservedPropertyObjectPU([], this, "users");
        this.__moments = new ObservedPropertyObjectPU([], this, "moments");
        this.__hasSearched = new ObservedPropertySimplePU(false, this, "hasSearched");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: SearchPage_Params) {
        if (params.query !== undefined) {
            this.query = params.query;
        }
        if (params.hotWords !== undefined) {
            this.hotWords = params.hotWords;
        }
        if (params.users !== undefined) {
            this.users = params.users;
        }
        if (params.moments !== undefined) {
            this.moments = params.moments;
        }
        if (params.hasSearched !== undefined) {
            this.hasSearched = params.hasSearched;
        }
    }
    updateStateVars(params: SearchPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__query.purgeDependencyOnElmtId(rmElmtId);
        this.__hotWords.purgeDependencyOnElmtId(rmElmtId);
        this.__users.purgeDependencyOnElmtId(rmElmtId);
        this.__moments.purgeDependencyOnElmtId(rmElmtId);
        this.__hasSearched.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__query.aboutToBeDeleted();
        this.__hotWords.aboutToBeDeleted();
        this.__users.aboutToBeDeleted();
        this.__moments.aboutToBeDeleted();
        this.__hasSearched.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __query: ObservedPropertySimplePU<string>;
    get query() {
        return this.__query.get();
    }
    set query(newValue: string) {
        this.__query.set(newValue);
    }
    private __hotWords: ObservedPropertyObjectPU<string[]>;
    get hotWords() {
        return this.__hotWords.get();
    }
    set hotWords(newValue: string[]) {
        this.__hotWords.set(newValue);
    }
    private __users: ObservedPropertyObjectPU<UserProfile[]>;
    get users() {
        return this.__users.get();
    }
    set users(newValue: UserProfile[]) {
        this.__users.set(newValue);
    }
    private __moments: ObservedPropertyObjectPU<Moment[]>;
    get moments() {
        return this.__moments.get();
    }
    set moments(newValue: Moment[]) {
        this.__moments.set(newValue);
    }
    private __hasSearched: ObservedPropertySimplePU<boolean>;
    get hasSearched() {
        return this.__hasSearched.get();
    }
    set hasSearched(newValue: boolean) {
        this.__hasSearched.set(newValue);
    }
    aboutToAppear(): void {
        const searchSvc = serviceManager.get<SearchService>('SearchService');
        if (searchSvc) {
            searchSvc.getHotWords().then((words: string[]) => { this.hotWords = words; });
        }
    }
    async doSearch(): Promise<void> {
        if (!this.query.trim())
            return;
        const searchSvc = serviceManager.get<SearchService>('SearchService');
        if (searchSvc) {
            const result = await searchSvc.search(this.query.trim());
            this.users = result.users;
            this.moments = result.moments;
            this.hasSearched = true;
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
            // Search bar
            Row.create();
            // Search bar
            Row.width('100%');
            // Search bar
            Row.padding({ left: 16, right: 16, top: 12, bottom: 8 });
            // Search bar
            Row.backgroundColor(Color.White);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('<');
            Text.fontSize(20);
            Text.fontColor('#6C5CE7');
            Text.onClick(() => router.back());
            Text.margin({ right: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.query, placeholder: '搜索用户、动态...' });
            TextInput.layoutWeight(1);
            TextInput.height(40);
            TextInput.borderRadius(20);
            TextInput.backgroundColor('#F0F0F0');
            TextInput.onChange((v: string) => { this.query = v; });
            TextInput.onSubmit(() => this.doSearch());
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('搜索');
            Text.fontSize(14);
            Text.fontColor('#6C5CE7');
            Text.margin({ left: 12 });
            Text.onClick(() => this.doSearch());
        }, Text);
        Text.pop();
        // Search bar
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (!this.hasSearched) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // Hot words
                        Column.create();
                        // Hot words
                        Column.padding(16);
                        // Hot words
                        Column.margin({ top: 8 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('热门搜索');
                        Text.fontSize(14);
                        Text.fontColor('#B2BEC3');
                        Text.margin({ bottom: 8 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Flex.create({ wrap: FlexWrap.Wrap });
                    }, Flex);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const word = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(word);
                                Text.fontSize(13);
                                Text.fontColor('#636E72');
                                Text.backgroundColor('#F0F0F0');
                                Text.borderRadius(16);
                                Text.padding({ left: 12, right: 12, top: 6, bottom: 6 });
                                Text.margin({ right: 8, top: 8 });
                                Text.onClick(() => {
                                    this.query = word;
                                    this.doSearch();
                                });
                            }, Text);
                            Text.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.hotWords, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
                    Flex.pop();
                    // Hot words
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // Search results
                        Scroll.create();
                        // Search results
                        Scroll.layoutWeight(1);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.padding(16);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.users.length > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('用户');
                                    Text.fontSize(14);
                                    Text.fontColor('#B2BEC3');
                                    Text.margin({ bottom: 8 });
                                }, Text);
                                Text.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = _item => {
                                        const user = _item;
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Row.create();
                                            Row.width('100%');
                                            Row.padding(12);
                                            Row.backgroundColor(Color.White);
                                            Row.borderRadius(8);
                                            Row.margin({ top: 4 });
                                            Row.onClick(() => {
                                                router.pushUrl({ url: 'pages/UserProfilePage', params: { user } });
                                            });
                                        }, Row);
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Text.create(user.nickname);
                                            Text.fontSize(15);
                                            Text.fontColor('#2D3436');
                                        }, Text);
                                        Text.pop();
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Text.create(` · ${user.age}岁`);
                                            Text.fontSize(13);
                                            Text.fontColor('#B2BEC3');
                                        }, Text);
                                        Text.pop();
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Blank.create();
                                        }, Blank);
                                        Blank.pop();
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Text.create(`${user.signature}`);
                                            Text.fontSize(12);
                                            Text.fontColor('#B2BEC3');
                                            Text.maxLines(1);
                                            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                                            Text.constraintSize({ maxWidth: '40%' });
                                        }, Text);
                                        Text.pop();
                                        Row.pop();
                                    };
                                    this.forEachUpdateFunction(elmtId, this.users, forEachItemGenFunction);
                                }, ForEach);
                                ForEach.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.moments.length > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('动态');
                                    Text.fontSize(14);
                                    Text.fontColor('#B2BEC3');
                                    Text.margin({ top: 16, bottom: 8 });
                                }, Text);
                                Text.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = _item => {
                                        const moment = _item;
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Column.create();
                                            Column.width('100%');
                                            Column.padding(12);
                                            Column.backgroundColor(Color.White);
                                            Column.borderRadius(8);
                                            Column.margin({ top: 4 });
                                            Column.alignItems(HorizontalAlign.Start);
                                            Column.onClick(() => {
                                                router.pushUrl({ url: 'pages/MomentDetailPage', params: { momentId: moment.id } });
                                            });
                                        }, Column);
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Text.create(moment.author.nickname);
                                            Text.fontSize(13);
                                            Text.fontColor('#6C5CE7');
                                        }, Text);
                                        Text.pop();
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Text.create(moment.content);
                                            Text.fontSize(14);
                                            Text.fontColor('#2D3436');
                                            Text.margin({ top: 4 });
                                            Text.maxLines(2);
                                            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                                        }, Text);
                                        Text.pop();
                                        Column.pop();
                                    };
                                    this.forEachUpdateFunction(elmtId, this.moments, forEachItemGenFunction);
                                }, ForEach);
                                ForEach.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.users.length === 0 && this.moments.length === 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('没有找到相关结果');
                                    Text.fontSize(14);
                                    Text.fontColor('#B2BEC3');
                                    Text.margin({ top: 40 });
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
                    // Search results
                    Scroll.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "SearchPage";
    }
}
registerNamedRoute(() => new SearchPage(undefined, {}), "", { bundleName: "com.neo.framework", moduleName: "entry", pagePath: "pages/SearchPage", pageFullPath: "examples/soul-app/entry/src/main/ets/pages/SearchPage", integratedHsp: "false", moduleType: "followWithHap" });
