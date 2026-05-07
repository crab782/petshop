# 构建流程说明

## 概述

本文档详细说明宠物服务平台 Electron 桌面应用的构建流程，包括开发模式、生产构建、多平台构建以及构建优化策略。

## 构建工具

### 技术栈

- **构建工具**：Vite 8.x
- **打包工具**：electron-builder 26.8.1
- **Electron 版本**：33.2.1
- **Node.js 版本**：20.19.0+

### 构建流程图

```
┌─────────────────────────────────────────────────────────┐
│                    构建流程                              │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐    ┌──────────────┐    ┌───────────┐│
│  │  源代码       │───►│  Vite 构建    │───►│  输出文件  ││
│  │  (src/)      │    │  (编译/打包)  │    │  (out/)   ││
│  └──────────────┘    └──────────────┘    └───────────┘│
│         │                   │                   │       │
│         │                   │                   │       │
│         ▼                   ▼                   ▼       │
│  ┌──────────────┐    ┌──────────────┐    ┌───────────┐│
│  │  主进程代码   │───►│  TypeScript  │───►│  main.js  ││
│  │  (electron/) │    │  编译         │    │           ││
│  └──────────────┘    └──────────────┘    └───────────┘│
│         │                   │                   │       │
│         │                   │                   │       │
│         ▼                   ▼                   ▼       │
│  ┌──────────────┐    ┌──────────────┐    ┌───────────┐│
│  │  预加载脚本   │───►│  TypeScript  │───►│ preload.js││
│  │              │    │  编译         │    │           ││
│  └──────────────┘    └──────────────┘    └───────────┘│
│         │                   │                   │       │
│         │                   │                   │       │
│         ▼                   ▼                   ▼       │
│  ┌──────────────┐    ┌──────────────┐    ┌───────────┐│
│  │  渲染进程     │───►│  Vue 构建     │───►│ renderer/ ││
│  │  (Vue 应用)  │    │  (Vite)       │    │           ││
│  └──────────────┘    └──────────────┘    └───────────┘│
│                                                  │       │
│                                                  ▼       │
│                                          ┌───────────┐ │
│                                          │ electron- │ │
│                                          │ builder   │ │
│                                          │  打包      │ │
│                                          └───────────┘ │
│                                                  │       │
│                                                  ▼       │
│                                          ┌───────────┐ │
│                                          │ 安装包     │ │
│                                          │ (NSIS/DMG)│ │
│                                          └───────────┘ │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## 开发模式

### 启动开发服务器

#### Web 模式

```bash
npm run dev
```

**特点**：
- 快速启动（< 1 秒）
- 热模块替换（HMR）
- 即时编译
- 开发工具集成

**访问地址**：`http://localhost:5173`

#### Electron 模式

```bash
npm run electron:dev
```

**特点**：
- 同时启动 Vite 开发服务器和 Electron
- 主进程和渲染进程热更新
- 完整的 Electron 功能支持
- 开发工具集成

**流程**：
1. 启动 Vite 开发服务器（端口 5173）
2. 等待开发服务器就绪
3. 编译主进程和预加载脚本
4. 启动 Electron 应用
5. 加载 `http://localhost:5173`

### 开发模式配置

#### Vite 配置

```typescript
export default defineConfig({
  server: {
    port: 5173,
    host: true,
    open: false,
    hmr: true,
  },
  build: {
    sourcemap: true,
    minify: false,
  },
  plugins: [
    vue(),
    vueJsx(),
    electron([
      {
        entry: 'electron/main/main.ts',
        onstart(options) {
          options.startup()
        },
        vite: {
          build: {
            outDir: 'out/main',
            sourcemap: true,
            minify: false,
          },
        },
      },
      {
        entry: 'electron/preload/preload.ts',
        onstart(options) {
          options.reload()
        },
        vite: {
          build: {
            outDir: 'out/preload',
            sourcemap: true,
            minify: false,
          },
        },
      },
    ]),
  ],
})
```

#### Electron Builder 配置

```yaml
appId: com.petshop.app
productName: 宠物服务平台

directories:
  output: dist_electron
  buildResources: build

electronVersion: 33.2.1
```

## 生产构建

### 构建命令

#### Windows 构建

```bash
npm run electron:build
```

**输出**：
- `dist_electron/宠物服务平台-Setup-0.0.0-x64.exe`：安装包
- `dist_electron/宠物服务平台-Portable-0.0.0-x64.exe`：便携版

#### 多平台构建

```bash
npm run electron:build:all
```

**输出**：
- Windows: `.exe` (NSIS 安装包)
- macOS: `.dmg` (磁盘镜像)
- Linux: `.AppImage`, `.deb`, `.tar.gz`

### 构建流程

#### 1. 清理输出目录

```bash
rm -rf out dist_electron
```

#### 2. 构建渲染进程

```bash
npm run build
```

**流程**：
1. 编译 Vue 组件
2. 打包静态资源
3. 优化代码（压缩、Tree Shaking）
4. 生成 Source Map
5. 输出到 `dist/` 目录

#### 3. 编译主进程

```bash
vite build --config electron/main/vite.config.ts
```

**流程**：
1. 编译 TypeScript
2. 打包依赖
3. 输出到 `out/main/main.js`

#### 4. 编译预加载脚本

```bash
vite build --config electron/preload/vite.config.ts
```

**流程**：
1. 编译 TypeScript
2. 打包依赖
3. 输出到 `out/preload/preload.js`

#### 5. 打包应用

```bash
electron-builder --win
```

**流程**：
1. 复制应用文件
2. 打包 Electron 运行时
3. 创建 ASAR 归档
4. 生成安装包
5. 代码签名（可选）

### 构建配置

#### electron-builder.yml

```yaml
appId: com.petshop.app
productName: 宠物服务平台
copyright: Copyright © 2024 PetShop

directories:
  output: dist_electron
  buildResources: build

win:
  target:
    - target: nsis
      arch:
        - x64
    - target: portable
      arch:
        - x64
  icon: build/icon.ico
  artifactName: ${productName}-${version}-${arch}.${ext}

nsis:
  oneClick: false
  allowToChangeInstallationDirectory: true
  createDesktopShortcut: true
  createStartMenuShortcut: true
  installerIcon: build/icon.ico
  uninstallerIcon: build/icon.ico
  installerHeaderIcon: build/icon.ico
  deleteAppDataOnUninstall: true
  runAfterFinish: true
  installerSidebar: build/installerSidebar.bmp
  artifactName: ${productName}-Setup-${version}-${arch}.${ext}

portable:
  artifactName: ${productName}-Portable-${version}-${arch}.${ext}

linux:
  target:
    - target: AppImage
      arch:
        - x64
    - target: deb
      arch:
        - x64
    - target: tar.gz
      arch:
        - x64
  icon: build/icon.png
  category: Utility
  maintainer: petshop@example.com
  artifactName: ${productName}-${version}-${arch}.${ext}
  desktop:
    Name: 宠物服务平台
    Comment: 宠物服务平台桌面应用
    Categories: Utility

mac:
  target:
    - target: dmg
      arch:
        - x64
        - arm64
    - target: zip
      arch:
        - x64
        - arm64
  icon: build/icon.icns
  category: public.app-category.utilities
  hardenedRuntime: true
  gatekeeperAssess: false
  entitlements: build/entitlements.mac.plist
  entitlementsInherit: build/entitlements.mac.plist
  artifactName: ${productName}-${version}-${arch}.${ext}

dmg:
  contents:
    - x: 130
      y: 220
    - x: 410
      y: 220
      type: link
      path: /Applications
  artifactName: ${productName}-${version}-${arch}.${ext}

publish:
  provider: github
  owner: petshop
  repo: petshop-desktop
  releaseType: release

files:
  - out/**/*
  - package.json
  - "!node_modules/**/*"
  - "!**/node_modules/*/{CHANGELOG.md,README.md,README,readme.md,readme}"
  - "!**/node_modules/*/{test,__tests__,tests,powered-test,example,examples}"
  - "!**/node_modules/*.d.ts"
  - "!**/node_modules/.bin"
  - "!**/*.{iml,o,hprof,orig,pyc,pyo,rbc,swp,csproj,sln,xproj}"
  - "!.editorconfig"
  - "!**/._*"
  - "!**/{.DS_Store,.git,.hg,.svn,CVS,RCS,SCCS,.gitignore,.gitattributes}"
  - "!**/{__pycache__,thumbs.db,.flowconfig,.idea,.vs,.nyc_output}"
  - "!**/{appveyor.yml,.travis.yml,circle.yml}"
  - "!**/{npm-debug.log,yarn.lock,.yarn-integrity,.yarn-metadata.json}"
  - "!**/*.map"
  - "!**/*.ts"
  - "!src/**/*"
  - "!electron/**/*.ts"
  - "!**/__tests__/**/*"
  - "!**/*.test.js"
  - "!**/*.spec.js"

extraResources:
  - from: resources
    to: resources
    filter:
      - "**/*"

asar: true
asarUnpack:
  - "**/*.node"
  - "**/node_modules/sharp/**/*"
  - "**/node_modules/better-sqlite3/**/*"

compression: maximum
electronDownload:
  cache: .electron-cache

electronVersion: 33.2.1

buildDependenciesFromSource: false
nodeGypRebuild: false
npmRebuild: true

extends: null
```

## 多平台构建

### Windows 构建

#### 环境要求

- Windows 10 或更高版本
- Node.js 20.19.0+
- Windows SDK（可选，用于代码签名）

#### 构建命令

```bash
npm run electron:build
```

#### 输出文件

- `宠物服务平台-Setup-0.0.0-x64.exe`：NSIS 安装包
- `宠物服务平台-Portable-0.0.0-x64.exe`：便携版

#### NSIS 配置

```yaml
nsis:
  oneClick: false
  allowToChangeInstallationDirectory: true
  createDesktopShortcut: true
  createStartMenuShortcut: true
  installerIcon: build/icon.ico
  uninstallerIcon: build/icon.ico
  installerHeaderIcon: build/icon.ico
  deleteAppDataOnUninstall: true
  runAfterFinish: true
  installerSidebar: build/installerSidebar.bmp
  artifactName: ${productName}-Setup-${version}-${arch}.${ext}
```

#### 代码签名

```yaml
win:
  certificateFile: path/to/certificate.pfx
  certificatePassword: your-password
  signingHashAlgorithms:
    - sha256
  signDlls: true
```

### macOS 构建

#### 环境要求

- macOS 10.15 (Catalina) 或更高版本
- Xcode Command Line Tools
- Node.js 20.19.0+

#### 安装 Xcode Command Line Tools

```bash
xcode-select --install
```

#### 构建命令

```bash
npm run electron:build:all
```

#### 输出文件

- `宠物服务平台-0.0.0-x64.dmg`：x64 架构磁盘镜像
- `宠物服务平台-0.0.0-arm64.dmg`：ARM64 架构磁盘镜像
- `宠物服务平台-0.0.0-x64.zip`：x64 架构压缩包
- `宠物服务平台-0.0.0-arm64.zip`：ARM64 架构压缩包

#### macOS 配置

```yaml
mac:
  target:
    - target: dmg
      arch:
        - x64
        - arm64
    - target: zip
      arch:
        - x64
        - arm64
  icon: build/icon.icns
  category: public.app-category.utilities
  hardenedRuntime: true
  gatekeeperAssess: false
  entitlements: build/entitlements.mac.plist
  entitlementsInherit: build/entitlements.mac.plist
  artifactName: ${productName}-${version}-${arch}.${ext}
```

#### 代码签名

```yaml
mac:
  hardenedRuntime: true
  gatekeeperAssess: false
  entitlements: build/entitlements.mac.plist
  entitlementsInherit: build/entitlements.mac.plist
```

#### 公证（Notarization）

```bash
# 提交公证
xcrun notarytool submit "宠物服务平台-0.0.0-x64.dmg" \
  --apple-id "your-apple-id@example.com" \
  --password "your-app-specific-password" \
  --team-id "your-team-id" \
  --wait

# 检查公证状态
xcrun notarytool info <submission-id> \
  --apple-id "your-apple-id@example.com" \
  --password "your-app-specific-password" \
  --team-id "your-team-id"
```

### Linux 构建

#### 环境要求

- Ubuntu 18.04 或更高版本
- Node.js 20.19.0+
- 构建工具

#### 安装构建工具

```bash
sudo apt-get update
sudo apt-get install -y build-essential
```

#### 构建命令

```bash
npm run electron:build:all
```

#### 输出文件

- `宠物服务平台-0.0.0-x64.AppImage`：AppImage 格式
- `宠物服务平台-0.0.0-x64.deb`：Debian 包
- `宠物服务平台-0.0.0-x64.tar.gz`：压缩包

#### Linux 配置

```yaml
linux:
  target:
    - target: AppImage
      arch:
        - x64
    - target: deb
      arch:
        - x64
    - target: tar.gz
      arch:
        - x64
  icon: build/icon.png
  category: Utility
  maintainer: petshop@example.com
  artifactName: ${productName}-${version}-${arch}.${ext}
  desktop:
    Name: 宠物服务平台
    Comment: 宠物服务平台桌面应用
    Categories: Utility
```

## 构建优化

### 1. 代码分割

#### Vite 配置

```typescript
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['vue', 'vue-router', 'pinia'],
          'element-plus': ['element-plus'],
          'echarts': ['echarts', 'vue-echarts'],
        },
      },
    },
  },
})
```

### 2. Tree Shaking

#### 确保支持 Tree Shaking

```typescript
import { Button, Input } from 'element-plus'
```

#### 配置

```typescript
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        exports: 'named',
      },
    },
  },
})
```

### 3. 压缩优化

#### Vite 配置

```typescript
export default defineConfig({
  build: {
    minify: 'esbuild',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
  },
})
```

### 4. ASAR 打包

#### 启用 ASAR

```yaml
asar: true
asarUnpack:
  - "**/*.node"
  - "**/node_modules/sharp/**/*"
  - "**/node_modules/better-sqlite3/**/*"
```

**优点**：
- 减少文件数量
- 提高读取速度
- 保护源代码

### 5. 压缩级别

#### 设置最大压缩

```yaml
compression: maximum
```

### 6. 排除不必要文件

#### 配置排除规则

```yaml
files:
  - out/**/*
  - package.json
  - "!node_modules/**/*"
  - "!**/*.map"
  - "!**/*.ts"
  - "!src/**/*"
  - "!electron/**/*.ts"
  - "!**/__tests__/**/*"
  - "!**/*.test.js"
  - "!**/*.spec.js"
```

### 7. 依赖优化

#### 外部化依赖

```typescript
export default defineConfig({
  build: {
    rollupOptions: {
      external: Object.keys(require('./package.json').dependencies),
    },
  },
})
```

### 8. 缓存优化

#### Electron 缓存

```yaml
electronDownload:
  cache: .electron-cache
```

#### npm 缓存

```bash
npm config set cache .npm-cache
```

## 构建产物

### Windows

```
dist_electron/
├── 宠物服务平台-Setup-0.0.0-x64.exe       # NSIS 安装包
├── 宠物服务平台-Portable-0.0.0-x64.exe    # 便携版
└── builder-effective-config.yaml          # 构建配置
```

### macOS

```
dist_electron/
├── 宠物服务平台-0.0.0-x64.dmg             # x64 磁盘镜像
├── 宠物服务平台-0.0.0-arm64.dmg           # ARM64 磁盘镜像
├── 宠物服务平台-0.0.0-x64.zip             # x64 压缩包
├── 宠物服务平台-0.0.0-arm64.zip           # ARM64 压缩包
└── builder-effective-config.yaml          # 构建配置
```

### Linux

```
dist_electron/
├── 宠物服务平台-0.0.0-x64.AppImage        # AppImage
├── 宠物服务平台-0.0.0-x64.deb             # Debian 包
├── 宠物服务平台-0.0.0-x64.tar.gz          # 压缩包
└── builder-effective-config.yaml          # 构建配置
```

## 构建脚本

### package.json

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "electron:dev": "concurrently -k \"npm run dev\" \"wait-on http://localhost:5173 && cross-env ELECTRON_RENDERER_URL=http://localhost:5173 electron .\"",
    "electron:build": "npm run build && electron-builder --win",
    "electron:build:all": "npm run build && electron-builder -wlm",
    "electron:preview": "npm run build && electron ."
  }
}
```

### 构建脚本说明

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动 Web 开发服务器 |
| `npm run build` | 构建生产版本（Web） |
| `npm run preview` | 预览生产构建 |
| `npm run electron:dev` | 启动 Electron 开发模式 |
| `npm run electron:build` | 构建 Windows 安装包 |
| `npm run electron:build:all` | 构建所有平台安装包 |
| `npm run electron:preview` | 预览 Electron 生产构建 |

## CI/CD 集成

### GitHub Actions

创建 `.github/workflows/build.yml`：

```yaml
name: Build Electron App

on:
  push:
    branches:
      - main
  pull_request:
    branches:
      - main

jobs:
  build:
    runs-on: ${{ matrix.os }}

    strategy:
      matrix:
        os: [windows-latest, macos-latest, ubuntu-latest]

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build application
        run: npm run electron:build:all

      - name: Upload artifacts
        uses: actions/upload-artifact@v4
        with:
          name: ${{ matrix.os }}-build
          path: dist_electron/
```

## 常见问题

### 1. 构建失败：内存不足

**问题**：
```
FATAL ERROR: Ineffective mark-compacts near heap limit
```

**解决方案**：
```bash
export NODE_OPTIONS="--max-old-space-size=8192"
npm run electron:build
```

### 2. Windows 构建失败：缺少 Windows SDK

**问题**：
```
Error: Cannot find Windows SDK
```

**解决方案**：
```bash
# 安装 Windows SDK
# 或禁用代码签名
# electron-builder.yml
win:
  sign: false
```

### 3. macOS 构建失败：缺少 Xcode

**问题**：
```
Error: Cannot find Xcode
```

**解决方案**：
```bash
# 安装 Xcode Command Line Tools
xcode-select --install
```

### 4. Linux 构建失败：缺少依赖

**问题**：
```
Error: Cannot find module 'xxx'
```

**解决方案**：
```bash
# 安装构建工具
sudo apt-get install -y build-essential

# 重新安装依赖
npm install
```

### 5. ASAR 打包失败

**问题**：
```
Error: ASAR packing failed
```

**解决方案**：
```yaml
# 禁用 ASAR 打包
asar: false
```

### 6. 构建体积过大

**解决方案**：
```yaml
# 启用最大压缩
compression: maximum

# 排除不必要文件
files:
  - out/**/*
  - package.json
  - "!**/*.map"
  - "!**/*.ts"
  - "!src/**/*"
```

## 总结

本文档详细介绍了宠物服务平台 Electron 桌面应用的构建流程，包括：

1. **构建工具**：Vite、electron-builder、Electron
2. **开发模式**：Web 模式、Electron 模式、配置说明
3. **生产构建**：构建命令、构建流程、构建配置
4. **多平台构建**：Windows、macOS、Linux 构建步骤
5. **构建优化**：代码分割、Tree Shaking、压缩优化、ASAR 打包
6. **构建产物**：各平台输出文件
7. **构建脚本**：package.json 脚本说明
8. **CI/CD 集成**：GitHub Actions 配置
9. **常见问题**：构建失败、内存不足、依赖缺失等问题解决方案

通过遵循本指南，可以高效地构建和打包 Electron 桌面应用，确保应用在不同平台上的稳定运行。
