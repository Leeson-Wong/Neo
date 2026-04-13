import abilityAccessCtrl from "@ohos:abilityAccessCtrl";
import bundleManager from "@ohos:bundle.bundleManager";
import type { Permissions } from "@ohos:abilityAccessCtrl";
/**
 * PermissionService — 统一权限管理服务
 *
 * 用法:
 *   const perm = new PermissionService()
 *   const granted = await perm.request('ohos.permission.CAMERA')
 *   if (granted) { ... }
 *
 *   // 批量请求
 *   const results = await perm.requestAll([
 *     'ohos.permission.CAMERA',
 *     'ohos.permission.LOCATION',
 *   ])
 */
export class PermissionService {
    private atManager: abilityAccessCtrl.AtManager;
    private tokenID: number;
    private grantedCache: Set<string> = new Set();
    private context: Context;
    constructor(context: Context) {
        this.context = context;
        this.atManager = abilityAccessCtrl.createAtManager();
        const bundleInfo = bundleManager.getBundleInfoForSelfSync(bundleManager.BundleFlag.GET_BUNDLE_INFO_DEFAULT);
        this.tokenID = bundleInfo.appInfo.accessTokenId;
    }
    /**
     * 检查权限是否已授予
     */
    async check(permission: string): Promise<boolean> {
        if (this.grantedCache.has(permission)) {
            return true;
        }
        try {
            const result = await this.atManager.checkAccessToken(this.tokenID, permission as Permissions);
            const granted = result === abilityAccessCtrl.GrantStatus.PERMISSION_GRANTED;
            if (granted) {
                this.grantedCache.add(permission);
            }
            return granted;
        }
        catch (e) {
            console.error(`[PermissionService] check failed for ${permission}:`, e);
            return false;
        }
    }
    /**
     * 请求权限
     */
    async request(permission: string): Promise<boolean> {
        const alreadyGranted = await this.check(permission);
        if (alreadyGranted)
            return true;
        try {
            const result = await this.atManager.requestPermissionsFromUser(this.context, [permission as Permissions]);
            const granted = result.authResults[0] === 0;
            if (granted) {
                this.grantedCache.add(permission);
            }
            return granted;
        }
        catch (e) {
            console.error(`[PermissionService] request failed for ${permission}:`, e);
            return false;
        }
    }
    /**
     * 批量请求权限
     */
    async requestAll(permissions: string[]): Promise<Record<string, boolean>> {
        const results: Record<string, boolean> = {};
        for (const perm of permissions) {
            results[perm] = await this.request(perm);
        }
        return results;
    }
    /**
     * 批量检查权限
     */
    async checkAll(permissions: string[]): Promise<boolean> {
        for (const perm of permissions) {
            if (!(await this.check(perm)))
                return false;
        }
        return true;
    }
    /**
     * 清除缓存
     */
    clearCache(): void {
        this.grantedCache.clear();
    }
}
