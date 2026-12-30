# petshop-android APK 命令行构建指南

更新时间：2026-12-30

本文档说明 `petshop-android/` 工程的定位、APK 构建链路、命令行工具链安装方法，以及 2026-12-30 首次打通构建时的修复记录和已知问题。不依赖 Android Studio，全程可命令行完成。

## 工程定位

- 本工程是 **Vue 3 + Vant 4 + Capacitor 的移动端 WebView 壳应用**：页面本身是手机适配的 Web 页面（Vite 构建，源码在 `src/`），通过 Capacitor 打包为 Android APK。
- APK 内容 = 原生空壳（负责打开 WebView）+ `dist/` 静态网页资源，不是原生 Kotlin/Java 界面。
- 直接 `npm run dev` 也可以作为移动版 H5 网页在浏览器中运行。
- `android/` 原生壳工程被 `.gitignore` 忽略，由 `npx cap add android` 本地生成，不入库。

构建链路总览：

```text
Vue 源码 (src/)
    │  npm run build          Vite 打包 → dist/
    ▼
dist/
    │  npx cap add android    首次：生成 android/ 原生 Gradle 工程
    │  npx cap sync android   每次网页产物更新后：同步 dist/ 进壳
    ▼
android/  (Gradle 工程)
    │  ./gradlew assembleDebug
    ▼
android/app/build/outputs/apk/debug/app-debug.apk
```

## 工具链安装（命令行版，无需 Android Studio）

实际必需的只有三样：JDK 17、Android SDK、Gradle（由 `gradlew` 自动下载，无需安装）。

1. **JDK 17**：Capacitor 6 / Android Gradle Plugin 8 要求。`java -version` 确认。
2. **Android SDK 命令行工具**：

   ```bash
   mkdir -p ~/Android/Sdk/cmdline-tools
   curl -o ~/cmdtools.zip https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
   unzip -q ~/cmdtools.zip -d ~/Android/Sdk/cmdline-tools
   mv ~/Android/Sdk/cmdline-tools/cmdline-tools ~/Android/Sdk/cmdline-tools/latest
   rm ~/cmdtools.zip
   ```

3. **接受许可证并安装组件**（Capacitor 6 需要 compileSdk 34）：

   ```bash
   export ANDROID_HOME=~/Android/Sdk
   export PATH=$ANDROID_HOME/cmdline-tools/latest/bin:$PATH
   yes | sdkmanager --licenses
   sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0"
   ```

注意：`/tmp` 可能是容量很小的 tmpfs，下载和解压应放在家目录进行。

## 构建步骤

首次构建（`android/` 尚不存在时）：

```bash
cd petshop-android
npm install
export ANDROID_HOME=~/Android/Sdk
npm run build          # 见"已知问题"：类型门槛通过前可用 npx vite build 代替
npx cap add android    # 仅首次需要
npx cap sync android
cd android && ./gradlew assembleDebug
```

后续重新构建（改了网页代码之后）：

```bash
cd petshop-android
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
```

产物：`android/app/build/outputs/apk/debug/app-debug.apk`（调试签名，可直接安装）。

安装到设备：

```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
# 或将 apk 文件传到手机上直接点击安装
```

首次 Gradle 构建需下载 Gradle 发行版和依赖，耗时约 7 分钟；之后增量构建很快。

## 签名说明

- `assembleDebug` 产物使用自动生成的 debug 签名，适合本机测试，不建议对外分发。
- 正式发布需要自建 keystore 做 release 签名（`gradlew assembleRelease` + 签名配置），尚未在本工程配置。

## 2026-12-30 构建链路修复记录（历史快照）

本工程此前从未实际执行过构建，2026-12-30 首次打通命令行 APK 链路时发现并修复了以下问题。此记录反映该时点状态，后续代码演进后以实际构建结果为准。

| 文件 | 问题 | 修复 |
|---|---|---|
| `package.json` | `vue-router: ^5.0.0` 解析到 5.7.7，其可选 peer 要求 vite 7/8，与工程的 vite 5 冲突（ERESOLVE）；且缺少 `@capacitor/android`，`cap add android` 无法执行 | `vue-router` 收紧为精确 `5.0.0`（5.0.0 无 vite peer）；安装 `@capacitor/android@^6.0.0`（实际 6.2.4） |
| `tsconfig.json` | `@/` 路径别名只在 `tsconfig.app.json` 配置，`vue-tsc --noEmit` 读取的根配置缺失，全部 `@/` 导入报 TS2307 | 根配置补充 `baseUrl` 和 `paths` |
| `src/main.ts` | `import Lazyload from 'vant/lazyload'` 路径不存在（TS2307） | 改为 `import { Lazyload } from 'vant'` |
| `vite.config.ts` | 依赖 `vite-plugin-style-import` 已停止维护，构建时先后报缺 `consola`、无 default 导出；且 `main.ts` 已引入 `vant/lib/index.css` 全量样式，该插件冗余 | 移除该插件及依赖，保留全量样式引入 |
| `src/components/HeaderBar.vue` | 用 `<template v-if>` 包裹命名插槽 `<template #right>`，Vue 编译器崩溃（Cannot read properties of undefined） | 去掉外层 `v-if` 包装（插槽未传时本身不渲染） |

修复后验证结果（2026-12-30）：`npx vite build` 通过（430 modules）；`npx cap add android` + `sync` 正常；`./gradlew assembleDebug` BUILD SUCCESSFUL，产物 3.8 MB，包名 `com.petshop.app`，minSdk 22 / targetSdk 34。

## 已知问题与注意事项

1. **`npm run build` 的类型门槛尚未通过**：脚本为 `vue-tsc --noEmit && vite build`，其中 `vue-tsc` 仍有约 40 个存量类型错误（未使用变量、Vant 组件 prop 类型不匹配、`@/types` 缺少 `UserInfo` 导出、`profile/favorites.vue` 函数名冲突等）。这些错误不影响 APK 产物内容，当前可用 `npx vite build` 直接产出网页资源。修复类型错误后应恢复使用完整 `npm run build`。
2. **生产 API 地址是占位符**：`.env.production` 中 `VITE_API_BASE_URL=https://api.pet-service.com` 为不存在的占位域名。APK 装机后所有请求会发往该地址。接入真实后端（如 `petshop-go` 部署地址）后需修改此文件并重新走"后续重新构建"流程。开发环境 `.env.development` 指向 `http://localhost:8080`，仅适用于浏览器调试。
3. **`android/` 与 `dist/` 不入库**：两者均在 `.gitignore` 中，换机器或新克隆后需完整执行一次"首次构建"流程。
4. **依赖解析**：若后续升级依赖再次出现 ERESOLVE，优先检查 peer 依赖冲突的根源（如本例的 vue-router 版本），不要习惯性使用 `--legacy-peer-deps`。
