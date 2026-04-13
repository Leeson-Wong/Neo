if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface MomentDetailPage_Params {
    moment?: Moment | null;
    commentText?: string;
    momentSvc?: MomentService;
}
import { serviceManager } from "@normalized:N&&&neo/Index&0.0.1";
import type { MomentService } from '../services/business/MomentService';
import type { Moment, MomentComment } from '../data/Models';
import router from "@ohos:router";
class MomentDetailPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__moment = new ObservedPropertyObjectPU(null, this, "moment");
        this.__commentText = new ObservedPropertySimplePU('', this, "commentText");
        this.momentSvc = undefined;
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: MomentDetailPage_Params) {
        if (params.moment !== undefined) {
            this.moment = params.moment;
        }
        if (params.commentText !== undefined) {
            this.commentText = params.commentText;
        }
        if (params.momentSvc !== undefined) {
            this.momentSvc = params.momentSvc;
        }
    }
    updateStateVars(params: MomentDetailPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__moment.purgeDependencyOnElmtId(rmElmtId);
        this.__commentText.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__moment.aboutToBeDeleted();
        this.__commentText.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __moment: ObservedPropertyObjectPU<Moment | null>;
    get moment() {
        return this.__moment.get();
    }
    set moment(newValue: Moment | null) {
        this.__moment.set(newValue);
    }
    private __commentText: ObservedPropertySimplePU<string>;
    get commentText() {
        return this.__commentText.get();
    }
    set commentText(newValue: string) {
        this.__commentText.set(newValue);
    }
    private momentSvc?: MomentService;
    aboutToAppear(): void {
        this.momentSvc = serviceManager.get<MomentService>('MomentService');
        const params = router.getParams() as Map<string, Object>;
        const momentId = (params?.get('momentId') as string) ?? '';
        this.loadMoment(momentId);
    }
    async loadMoment(momentId: string): Promise<void> {
        if (this.momentSvc) {
            const feed = await this.momentSvc.getFeed(1);
            const found = feed.find(m => m.id === momentId);
            if (found) {
                this.moment = found;
            }
        }
    }
    async submitComment(): Promise<void> {
        if (!this.commentText.trim() || !this.moment || !this.momentSvc)
            return;
        await this.momentSvc.comment(this.moment.id, this.commentText.trim());
        this.commentText = '';
        this.loadMoment(this.moment.id);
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
            Row.height(56);
            // Header
            Row.padding({ left: 16, right: 16 });
            // Header
            Row.backgroundColor(Color.White);
            // Header
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('<');
            Text.fontSize(20);
            Text.fontColor('#6C5CE7');
            Text.onClick(() => router.back());
            Text.padding({ right: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('动态详情');
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#2D3436');
        }, Text);
        Text.pop();
        // Header
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.moment) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.layoutWeight(1);
                        Scroll.padding(16);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.padding(16);
                        Column.backgroundColor(Color.White);
                        Column.borderRadius(12);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // Author info
                        Row.create();
                        // Author info
                        Row.width('100%');
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.moment.author.nickname);
                        Text.fontSize(16);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#2D3436');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                    }, Blank);
                    Blank.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.formatTime(this.moment.createdAt));
                        Text.fontSize(12);
                        Text.fontColor('#B2BEC3');
                    }, Text);
                    Text.pop();
                    // Author info
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // Content
                        Text.create(this.moment.content);
                        // Content
                        Text.fontSize(16);
                        // Content
                        Text.fontColor('#2D3436');
                        // Content
                        Text.margin({ top: 12 });
                        // Content
                        Text.width('100%');
                    }, Text);
                    // Content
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
                                Text.margin({ right: 8, top: 4 });
                            }, Text);
                            Text.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.moment.tags, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
                    // Tags
                    Flex.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // Like button
                        Row.create();
                        // Like button
                        Row.margin({ top: 16 });
                        // Like button
                        Row.onClick(() => {
                            if (this.moment && this.momentSvc) {
                                this.momentSvc.like(this.moment.id);
                                this.loadMoment(this.moment.id);
                            }
                        });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.moment.isLiked ? '❤️' : '🤍');
                        Text.fontSize(18);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(` ${this.moment.likes}`);
                        Text.fontSize(14);
                        Text.fontColor('#636E72');
                    }, Text);
                    Text.pop();
                    // Like button
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // Comments section
                        Divider.create();
                        // Comments section
                        Divider.margin({ top: 16, bottom: 8 });
                    }, Divider);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(`评论 (${this.moment.comments.length})`);
                        Text.fontSize(15);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#2D3436');
                        Text.width('100%');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const comment = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.width('100%');
                                Row.padding({ top: 8, bottom: 8 });
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(comment.author.nickname);
                                Text.fontSize(13);
                                Text.fontWeight(FontWeight.Medium);
                                Text.fontColor('#6C5CE7');
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(': ');
                                Text.fontSize(13);
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(comment.content);
                                Text.fontSize(13);
                                Text.fontColor('#636E72');
                                Text.layoutWeight(1);
                            }, Text);
                            Text.pop();
                            Row.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.moment.comments, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
                    Column.pop();
                    Scroll.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // Comment input
                        Row.create();
                        // Comment input
                        Row.padding({ left: 12, right: 12, top: 8, bottom: 8 });
                        // Comment input
                        Row.backgroundColor('#F8F9FA');
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ text: this.commentText, placeholder: '写评论...' });
                        TextInput.layoutWeight(1);
                        TextInput.height(40);
                        TextInput.borderRadius(20);
                        TextInput.backgroundColor(Color.White);
                        TextInput.onChange((v: string) => { this.commentText = v; });
                    }, TextInput);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('发送');
                        Text.fontSize(14);
                        Text.fontColor(Color.White);
                        Text.backgroundColor('#6C5CE7');
                        Text.borderRadius(20);
                        Text.padding({ left: 16, right: 16, top: 10, bottom: 10 });
                        Text.margin({ left: 8 });
                        Text.onClick(() => this.submitComment());
                    }, Text);
                    Text.pop();
                    // Comment input
                    Row.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    private formatTime(ts: number): string {
        const diff = Date.now() - ts;
        if (diff < 3600000)
            return `${Math.floor(diff / 60000)}分钟前`;
        if (diff < 86400000)
            return `${Math.floor(diff / 3600000)}小时前`;
        return `${Math.floor(diff / 86400000)}天前`;
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "MomentDetailPage";
    }
}
registerNamedRoute(() => new MomentDetailPage(undefined, {}), "", { bundleName: "com.neo.framework", moduleName: "entry", pagePath: "pages/MomentDetailPage", pageFullPath: "examples/soul-app/entry/src/main/ets/pages/MomentDetailPage", integratedHsp: "false", moduleType: "followWithHap" });
