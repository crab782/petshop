# 开发环境搭建指南

## 概述

本文档详细说明宠物服务平台 Electron 桌面应用的开发环境搭建步骤，包括环境要求、依赖安装、开发服务器启动以及常见问题解决方案。

## 环境要求

### 操作系统

- **Windows**: Windows 10 或更高版本（推荐 Windows 11）
- **macOS**: macOS 10.15 (Catalina) 或更高版本
- **Linux**: Ubuntu 18.04 或更高版本（或其他主流发行版）

### Node.js

**版本要求**：Node.js 20.19.0 或更高版本（推荐使用 LTS 版本）

**检查 Node.js 版本**：
```bash
node --version
```

**安装 Node.js**：

#### Windows
1. 访问 [Node.js 官网](https://nodejs.org/)
2. 下载 LTS 版本安装包
3. 运行安装程序，按照提示完成安装

#### macOS
```bash
# 使用 Homebrew 安装
brew install node@20

# 或使用 nvm 安装
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install --lts
nvm use --lts
```

#### Linux
```bash
# 使用 NodeSource 仓库
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 或使用 nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install --lts
nvm use --lts
```

### 包管理器

**npm**（Node.js 自带）：
```bash
npm --version
```

**或使用 pnpm**（推荐）：
```bash
# 安装 pnpm
npm install -g pnpm

# 检查版本
pnpm --version
```

### Git

**版本要求**：Git 2.20 或更高版本

**检查 Git 版本**：
```bash
git --version
```

**安装 Git**：

#### Windows
1. 访问 [Git 官网](https://git-scm.com/)
2. 下载安装包
3. 运行安装程序

#### macOS
```bash
brew install git
```

#### Linux
```bash
sudo apt-get install git
```

### IDE/编辑器

**推荐使用**：
- **Visual Studio Code**（推荐）
- **WebStorm**
- **其他支持 TypeScript 的编辑器**

#### VS Code 推荐扩展

安装以下 VS Code 扩展以提高开发效率：

1. **Vue - Official** (Vue.volar)
   - Vue 3 语法高亮和智能提示

2. **TypeScript Vue Plugin (Volar)** (Vue.vscode-typescript-vue-plugin)
   - TypeScript 支持

3. **ESLint** (dbaeumer.vscode-eslint)
   - 代码检查

4. **Prettier - Code formatter** (esbenp.prettier-vscode)
   - 代码格式化

5. **Tailwind CSS IntelliSense** (bradlc.vscode-tailwindcss)
   - Tailwind CSS 智能提示

6. **Path Intellisense** (christian-kohler.path-intellisense)
   - 路径自动补全

7. **GitLens** (eamodio.gitlens)
   - Git 增强

## 项目克隆

### 克隆仓库

```bash
# 使用 HTTPS
git clone https://github.com/your-repo/petshop.git

# 或使用 SSH
git clone git@github.com:your-repo/petshop.git

# 进入项目目录
cd petshop
```

### 切换到前端目录

```bash
cd petshop-vue
```

## 依赖安装

### 安装项目依赖

```bash
# 使用 npm
npm install

# 或使用 pnpm（推荐）
pnpm install
```

### 安装时间

首次安装依赖可能需要 5-10 分钟，具体取决于网络速度。

### 网络问题解决

如果遇到网络问题，可以使用国内镜像源：

#### 使用淘宝镜像

```bash
# 设置 npm 镜像源
npm config set registry https://registry.npmmirror.com

# 设置 Electron 镜像源
npm config set electron_mirror https://npmmirror.com/mirrors/electron/

# 安装依赖
npm install
```

#### 使用 pnpm 镜像

```bash
# 设置 pnpm 镜像源
pnpm config set registry https://registry.npmmirror.com

# 安装依赖
pnpm install
```

## 环境变量配置

### 开发环境变量

创建 `.env.development` 文件（如果不存在）：

```env
# 应用标题
VITE_APP_TITLE=宠物服务平台

# API 基础 URL
VITE_API_BASE_URL=http://localhost:8080

# 应用环境
VITE_APP_ENV=development

# 是否启用 Mock 数据
VITE_USE_MOCK=true

# 是否启用离线缓存
VITE_ENABLE_OFFLINE_CACHE=false
```

### 生产环境变量

创建 `.env.production` 文件（如果不存在）：

```env
# 应用标题
VITE_APP_TITLE=宠物服务平台

# API 基础 URL
VITE_API_BASE_URL=https://api.pet-service.com

# 应用环境
VITE_APP_ENV=production

# 是否启用 Mock 数据
VITE_USE_MOCK=false

# 是否启用离线缓存
VITE_ENABLE_OFFLINE_CACHE=true
```

### 测试环境变量

创建 `.env.test` 文件（如果不存在）：

```env
# 应用标题
VITE_APP_TITLE=宠物服务平台（测试）

# API 基础 URL
VITE_API_BASE_URL=http://test-api.pet-service.com

# 应用环境
VITE_APP_ENV=test

# 是否启用 Mock 数据
VITE_USE_MOCK=false

# 是否启用离线缓存
VITE_ENABLE_OFFLINE_CACHE=false
```

## 开发服务器启动

### Web 模式开发

```bash
# 启动 Web 开发服务器
npm run dev
```

访问 `http://localhost:5173` 查看应用。

### Electron 模式开发

```bash
# 启动 Electron 开发模式
npm run electron:dev
```

此命令会：
1. 启动 Vite 开发服务器（端口 5173）
2. 等待开发服务器就绪
3. 启动 Electron 应用并加载开发服务器

### 开发服务器配置

#### Vite 配置

查看 `vite.config.ts` 文件：

```typescript
export default defineConfig({
  server: {
    port: 5173,
    host: true,
    open: false,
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
            rollupOptions: {
              external: Object.keys(dependencies),
            },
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
          },
        },
      },
    ]),
  ],
})
```

#### Electron 配置

查看 `electron-builder.yml` 文件：

```yaml
appId: com.petshop.app
productName: 宠物服务平台

directories:
  output: dist_electron
  buildResources: build

electronVersion: 33.2.1
```

## 开发工具

### Vue DevTools

安装 Vue DevTools 浏览器扩展以调试 Vue 应用：

1. **Chrome**: [Vue.js devtools](https://chrome.google.com/webstore/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
2. **Firefox**: [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
3. **Edge**: [Vue.js devtools](https://microsoftedge.microsoft.com/addons/detail/vuejs-devtools/olofadcdnkkjdfgjcmjaadnlehnnihnl)

### Electron DevTools

在 Electron 应用中，可以通过以下方式打开 DevTools：

1. **快捷键**：
   - Windows/Linux: `F12` 或 `Ctrl+Shift+I`
   - macOS: `Cmd+Option+I`

2. **菜单**：
   - 点击 "帮助" -> "切换开发者工具"

3. **代码**：
   ```typescript
   mainWindow.webContents.openDevTools()
   ```

### React/Vue DevTools in Electron

在 Electron 中使用 Vue DevTools：

```typescript
import { session } from 'electron'

app.whenReady().then(() => {
  // 安装 Vue DevTools
  session.defaultSession.loadExtension(
    path.join(os.homedir(), '/Library/Application Support/Google/Chrome/Default/Extensions/nhdogjmejiglipccpnnnanhbledajbpd/6.0.0.2_0')
  )
})
```

## 代码检查和格式化

### 运行 ESLint

```bash
# 检查代码
npm run lint

# 自动修复
npm run lint:eslint -- --fix
```

### 运行 Prettier

```bash
# 格式化代码
npm run format
```

### 类型检查

```bash
# 运行 TypeScript 类型检查
npm run type-check
```

## 测试

### 单元测试

```bash
# 运行单元测试
npm run test

# 运行单元测试（UI 模式）
npm run test:ui

# 运行单元测试（覆盖率）
npm run test:coverage
```

### E2E 测试

```bash
# 运行 E2E 测试
npm run test:e2e

# 运行 E2E 测试（UI 模式）
npm run test:e2e:ui

# 查看 E2E 测试报告
npm run test:e2e:report
```

## 常见问题

### 1. Node 版本不匹配

**问题**：
```
error: The engine "node" is incompatible with this module.
```

**解决方案**：
```bash
# 使用 nvm 切换到正确的 Node 版本
nvm install 20
nvm use 20

# 或使用 nvm use --lts
nvm use --lts
```

### 2. 依赖安装失败

**问题**：
```
npm ERR! network request to https://registry.npmjs.org/ failed
```

**解决方案**：
```bash
# 清除 npm 缓存
npm cache clean --force

# 使用国内镜像源
npm config set registry https://registry.npmmirror.com

# 重新安装
npm install
```

### 3. Electron 下载失败

**问题**：
```
Error: Electron failed to install correctly
```

**解决方案**：
```bash
# 设置 Electron 镜像源
npm config set electron_mirror https://npmmirror.com/mirrors/electron/

# 重新安装 Electron
npm install electron --save-dev
```

### 4. TypeScript 类型错误

**问题**：
```
error TS2307: Cannot find module 'xxx'.
```

**解决方案**：
```bash
# 重新生成类型定义
npm run type-check

# 或安装缺失的类型定义
npm install --save-dev @types/xxx
```

### 5. Vite 启动失败

**问题**：
```
Error: Port 5173 is already in use
```

**解决方案**：
```bash
# Windows: 查找并结束占用端口的进程
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# macOS/Linux: 查找并结束占用端口的进程
lsof -i :5173
kill -9 <PID>

# 或修改 Vite 配置使用其他端口
# vite.config.ts
export default defineConfig({
  server: {
    port: 5174,
  },
})
```

### 6. Electron 窗口无法显示

**问题**：
```
Electron window shows blank screen
```

**解决方案**：
```bash
# 检查开发服务器是否正常运行
curl http://localhost:5173

# 检查环境变量是否正确
echo $ELECTRON_RENDERER_URL

# 重新启动 Electron
npm run electron:dev
```

### 7. 热更新不工作

**问题**：
修改代码后页面不自动刷新

**解决方案**：
```bash
# 检查 Vite 配置
# vite.config.ts
export default defineConfig({
  server: {
    hmr: true,
  },
})

# 清除缓存并重启
rm -rf node_modules/.vite
npm run dev
```

### 8. 内存不足

**问题**：
```
FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory
```

**解决方案**：
```bash
# 增加 Node.js 内存限制
export NODE_OPTIONS="--max-old-space-size=8192"

# 或在 package.json 中修改脚本
"scripts": {
  "dev": "node --max-old-space-size=8192 ./node_modules/vite/bin/vite.js"
}
```

### 9. 权限问题

**问题**：
```
EACCES: permission denied
```

**解决方案**：
```bash
# macOS/Linux: 修复 npm 权限
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) /usr/local/lib/node_modules

# 或使用 nvm 管理 Node.js
nvm install --lts
nvm use --lts
```

### 10. Git 相关问题

**问题**：
```
fatal: not a git repository
```

**解决方案**：
```bash
# 初始化 Git 仓库
git init

# 或克隆项目
git clone https://github.com/your-repo/petshop.git
```

## 开发流程

### 1. 创建功能分支

```bash
# 创建并切换到新分支
git checkout -b feature/new-feature

# 或使用简写
git switch -c feature/new-feature
```

### 2. 开发和测试

```bash
# 启动开发服务器
npm run electron:dev

# 运行测试
npm run test

# 运行类型检查
npm run type-check

# 运行代码检查
npm run lint
```

### 3. 提交代码

```bash
# 添加修改的文件
git add .

# 提交修改
git commit -m "feat: 添加新功能"

# 推送到远程仓库
git push origin feature/new-feature
```

### 4. 创建 Pull Request

1. 访问 GitHub/GitLab 仓库页面
2. 点击 "New Pull Request"
3. 选择源分支和目标分支
4. 填写 PR 标题和描述
5. 等待代码审查

## 调试技巧

### 1. 使用 console.log

```typescript
console.log('Debug info:', data)
```

### 2. 使用 debugger

```typescript
debugger
```

### 3. 使用 Vue DevTools

- 查看组件树
- 查看组件状态
- 查看 Pinia 状态
- 查看路由信息

### 4. 使用 Electron DevTools

- 查看网络请求
- 查看控制台输出
- 查看元素样式
- 查看性能信息

### 5. 主进程调试

在 VS Code 中调试主进程：

创建 `.vscode/launch.json`：
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Main Process",
      "type": "node",
      "request": "launch",
      "cwd": "${workspaceFolder}",
      "runtimeExecutable": "${workspaceFolder}/node_modules/.bin/electron",
      "windows": {
        "runtimeExecutable": "${workspaceFolder}/node_modules/.bin/electron.cmd"
      },
      "args": ["."],
      "outputCapture": "std",
      "env": {
        "ELECTRON_RENDERER_URL": "http://localhost:5173"
      }
    }
  ]
}
```

## 性能优化

### 1. 开发服务器优化

```typescript
export default defineConfig({
  server: {
    port: 5173,
    host: true,
    hmr: true,
  },
  build: {
    sourcemap: true,
    minify: 'esbuild',
  },
})
```

### 2. 依赖预构建

Vite 会自动预构建依赖，如果遇到问题：

```bash
# 清除预构建缓存
rm -rf node_modules/.vite

# 重新启动
npm run dev
```

### 3. 减少类型检查时间

```json
{
  "compilerOptions": {
    "skipLibCheck": true,
    "incremental": true
  }
}
```

## 总结

本文档详细介绍了宠物服务平台 Electron 桌面应用的开发环境搭建步骤，包括：

1. **环境要求**：操作系统、Node.js、包管理器、Git、IDE
2. **项目克隆**：克隆仓库、切换目录
3. **依赖安装**：安装依赖、网络问题解决
4. **环境变量配置**：开发、生产、测试环境变量
5. **开发服务器启动**：Web 模式、Electron 模式
6. **开发工具**：Vue DevTools、Electron DevTools
7. **代码检查和格式化**：ESLint、Prettier、类型检查
8. **测试**：单元测试、E2E 测试
9. **常见问题**：版本、依赖、端口、权限等问题解决方案
10. **开发流程**：分支创建、开发测试、提交代码、创建 PR
11. **调试技巧**：console.log、debugger、DevTools、主进程调试
12. **性能优化**：开发服务器优化、依赖预构建、类型检查优化

按照本指南搭建开发环境后，即可开始进行 Electron 桌面应用的开发工作。
