# 前端与移动端工程指南

更新时间：2026-12-30

本文是前端（Web）与移动端工程的分工定位、选型结论和开发指引。项目结构与完整模块清单以 [PROJECT_MAP.md](./PROJECT_MAP.md) 为准；各工程当天验证细节见文末链接。

## 工程定位总览

| 工程 | 角色 | 状态 |
|---|---|---|
| `petshop-vue/` | Web 主前端（迁移期间保留运行） | 活跃维护，Docker 部署入口 |
| `petshop-react/` | Web 前端替代工程（Vue → React 全量迁移已完成） | 主体完成，尚未切换为生产入口 |
| `petshop-uniapp/` | **移动端主攻工程（uni-app）** | H5 已验证可用；**小程序端为当前开发方向** |
| `petshop-android/` | Capacitor/H5+APK 验证壳（20 页） | 冻结不投入；App 能力由 uni-app 承接，保留不删除 |
| `petshop-mobile/` | 早期 uni-app 脚手架（17 页） | 不投入开发，保留不删除（git 未跟踪，从未入库） |

选型依据（2026-12-30 实测）：三候选中 petshop-uniapp 页面覆盖最全（127 页）、设施最全（vitest/playwright/安全脚本）、且与 Web 主前端同为 Vue 3 + Pinia + TS，API/类型/状态逻辑可直接平移复用。详见 [petshop-uniapp/docs/BUILD_EVAL_REPORT_2026-12-30.md](../petshop-uniapp/docs/BUILD_EVAL_REPORT_2026-12-30.md)。

## Web 前端复用路径

移动端不重写业务逻辑，按以下方式复用 Web 侧资产：

```text
petshop-vue/ 或 petshop-react/
    ├── src/api/     请求函数 + 类型定义 → 平移到 petshop-uniapp/src/api/
    │                 （axios 调用改为 src/utils/request.ts 的 uni.request 封装，
    │                   该封装已含 token 注入与 401 刷新）
    ├── src/stores/  Pinia store 业务逻辑 → 对齐到 petshop-uniapp/src/stores/
    ├── src/types/   领域类型 → 直接复制
    └── 页面布局/交互 → 作为移动端页面的实现参考（不机械照搬 DOM 结构）
```

- Web 双前端的分工与切换条件见 [petshop-react/docs/REACT_MIGRATION_COMPLETION_REPORT.md](../petshop-react/docs/REACT_MIGRATION_COMPLETION_REPORT.md)。
- 复用以 petshop-vue 为准（当前线上基线）；petshop-react 完成切换后以 react 为准。

## petshop-uniapp 开发说明（小程序端）

### 现状与技术栈

- uni-app 3.0（Vue 3.4 + TypeScript + Vite 5）+ Pinia 2；`pages.json` 注册 128 页（用户端/商家端/管理端）。
- H5 端构建与测试已于 2026-12-30 验证通过（`build:h5` 通过、`test:run` 52/62）。
- 已知债与修复记录见评估报告"遗留问题"一节。

### 常用命令

```bash
cd petshop-uniapp
npm install --registry=https://registry.npmmirror.com   # lockfile 锁定镜像源
npm run dev:h5            # H5 开发（浏览器调试最快）
npm run build:h5          # H5 构建 → dist/build/h5/
npm run dev:mp-weixin     # 微信小程序开发构建
npm run build:mp-weixin   # 微信小程序生产构建
npm run test:run          # 单元测试
```

微信开发者工具导入目录：开发 `dist/dev/mp-weixin`，生产 `dist/build/mp-weixin`（需先执行对应 build/dev 命令生成）。

### 关键约束：UI 组件库

约 60+ 存量页面使用 Vant 4 组件。**Vant 是纯 Web 组件库，微信小程序端不可用**，这是小程序路线的核心约束：

- **做小程序（当前方向）**：新增页面与需要小程序化的页面改用 `wot-design-uni`（Vue3+TS、活跃维护、H5/小程序双端）；存量 Vant 页面按"哪个页面要上小程序就先改哪个"的节奏逐步替换，不做一次性大改。
- 仅 H5/App：可继续 Vant 现状（App 端 uni-app 用 WebView 渲染，可承载 Vant）。
- 禁止在目标为小程序的新页面中新增 Vant 引用。

### 多端差异处理

- 平台差异用 uni-app 条件编译：`#ifdef MP-WEIXIN` / `#ifdef H5` / `#ifdef APP-PLUS`。
- API 基址走 `VITE_API_BASE_URL` 环境变量（`src/utils/request.ts`）；小程序端还需在微信平台配置合法请求域名。
- 登录态沿用 token 键名约定（`user_token` 等），与 Web 端鉴权语义保持一致。

### 新增页面流程

1. `src/pages/<模块>/<页面>.vue` 建页，并在 `src/pages.json` 登记路径与标题（只登记已实现的页面，避免出现"注册但无文件"导致构建失败）。
2. API 函数放 `src/api/`，复用 `src/utils/request.ts`，类型放 `src/types/` 或 API 文件内。
3. UI 优先使用 `wot-design-uni`；自研基础组件在 `src/components/`（现有 pet-* 风格组件可扩展）。
4. 页面完成后跑 `npm run build:h5` 与相关单测；小程序目标页面需 `build:mp-weixin` 验证。

## 遗留工程处置说明

按当前决策：**不删除、不投入**任何遗留前端工程。

- `petshop-android/`：保留现状；其命令行 APK 构建链路与文档（[petshop-android/docs/APK构建指南.md](../petshop-android/docs/APK构建指南.md)）可作为 Capacitor 技术参考。待 uni-app App 端跑通后可再议归档。
- `petshop-mobile/`：保留现状；因从未入库，如需清理届时另行决策。
- uni-app App 端（APK）打包能力验证后，更新本文与 PROJECT_MAP 的状态。

## 相关文档

- 项目结构总图：[PROJECT_MAP.md](./PROJECT_MAP.md)
- uni-app 构建评估与修复：[petshop-uniapp/docs/BUILD_EVAL_REPORT_2026-12-30.md](../petshop-uniapp/docs/BUILD_EVAL_REPORT_2026-12-30.md)
- React 迁移完成报告：[petshop-react/docs/REACT_MIGRATION_COMPLETION_REPORT.md](../petshop-react/docs/REACT_MIGRATION_COMPLETION_REPORT.md)
- React 构建修复报告：[petshop-react/docs/BUILD_FIX_REPORT_2026-12-30.md](../petshop-react/docs/BUILD_FIX_REPORT_2026-12-30.md)
- Android APK 构建指南：[petshop-android/docs/APK构建指南.md](../petshop-android/docs/APK构建指南.md)
