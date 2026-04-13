import type { AppPropagation } from "./AppPropagation";
import { serviceManager } from "@normalized:N&&&neo/src/main/ets/core/ServiceManager&0.0.1";
import { ServiceLifeCycle } from "@normalized:N&&&neo/src/main/ets/core/ServiceLifeCycle&0.0.1";
/**
 * Service
 * 构造函数中不能使用上下文
 * init中可安全获取上下文
 * loginCallback登录时会被触发
 * logoutCallback登出时会被触发
 */
export abstract class Service implements AppPropagation {
    private lifecycle: ServiceLifeCycle = ServiceLifeCycle.NONE;
    context: Context | undefined;
    depServices: AppPropagation[] = [];
    tag: string = this.constructor.name;
    constructor(services: Service[]) {
        this.depServices = services;
    }
    /**
     * 将自己注册到整个应用中，统一上下文并完成初始化
     *
     * @param context 获取上下文
     * @param depServices 明确声明自己依赖的其他Service
     */
    register = (cxt: Context) => {
        this.context = cxt;
        this.init();
        this.lifecycle = ServiceLifeCycle.INITIALIZED;
    };
    loginCallback = async () => {
        this.load().then((res: boolean) => {
            if (res) {
                this.lifecycle = ServiceLifeCycle.WORKING;
                serviceManager.refreshNode(this, this.lifecycle);
            }
        });
    };
    logoutCallback = async () => {
        this.unload().then((res: boolean) => {
            if (res) {
                this.lifecycle = ServiceLifeCycle.INITIALIZED;
                serviceManager.refreshNode(this, this.lifecycle);
            }
        });
    };
    /**
     * NOTE ！！！不可以在这里使用网络IO！！！ 主要是为了初始化成员属性，初始化完成的并不能直接使用
     */
    init() { }
    // 数据齐备开始初始化，完成后即可转换状态到WORKING
    async load(): Promise<boolean> { return true; }
    // 必须是异步的
    async unload(): Promise<boolean> { return true; }
    // 切换企业状态时重新加载
    reload: () => void = () => {
        this.unload().then((res: boolean) => {
            if (!res) {
                return;
            }
            this.load();
        });
    };
}
