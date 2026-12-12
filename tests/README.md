# 测试

## core 逻辑测试（`core/`）

不需要 DevEco 和设备，Node >= 22.7 即可：

```bash
node scripts/test-core.mjs              # 全部
node scripts/test-core.mjs lifecycle    # 只跑文件名里带 lifecycle 的
```

覆盖的是 `neo/src/main/ets/core`：登录/登出的依赖顺序与失败路径、循环依赖、重复登录、`NeoModule` 校验、`Scope`、`Observable` / `StateBinder`。

两点说明：

- 跑的就是打进 HAR 的那份源码（交给 Node 自带的类型擦除执行），不是另抄一份 JS。
- 它只验证逻辑。ArkTS 的语法约束（`any`、展开运算符那些）和声明文件的生成，仍然要靠 DevEco 编译 HAR 来保证：
  `hvigorw assembleHar --mode module -p product=default -p module=neo@default`。

## 设备测试（本目录下的 `*.test.ets`）

`EventBus.test.ets`、`Integration.test.ets`、`Benchmark.test.ets` 是按 hypium 写的，覆盖 infra 里依赖系统能力的部分
（Preferences、rawfile 配置等）。它们目前**没有挂到任何可运行的测试目标上**，也没法在本机验证，
要在 DevEco 里建 ohosTest 目标并接好之后才能跑。
