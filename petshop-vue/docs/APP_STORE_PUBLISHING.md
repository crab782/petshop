# 应用商店发布指南

## 概述

本文档详细说明如何将宠物服务平台 Electron 桌面应用发布到各大应用商店，包括 Microsoft Store（Windows）、Mac App Store（macOS）以及自动更新配置。

## 发布前准备

### 1. 应用信息准备

#### 基本信息

- **应用名称**：宠物服务平台
- **应用 ID**：com.petshop.app
- **版本号**：遵循语义化版本（如 1.0.0）
- **应用描述**：宠物服务平台桌面应用
- **关键词**：宠物、服务、电商、预约
- **分类**：工具/生活
- **支持语言**：简体中文、英文

#### 应用资源

- **应用图标**：
  - Windows: 256x256 PNG/ICO
  - macOS: 512x512/1024x1024 PNG/ICNS
  - Linux: 512x512 PNG
- **应用截图**：
  - Windows: 至少 1 张，推荐 1366x768 或更高
  - macOS: 至少 1 张，推荐 1280x800 或更高
- **宣传图片**：
  - Windows: 2400x1200 像素
  - macOS: 2732x2048 像素
- **隐私政策 URL**
- **使用条款 URL**

### 2. 开发者账号

#### Microsoft Store

1. 访问 [Microsoft Partner Center](https://partner.microsoft.com/)
2. 注册开发者账号（个人 $19，公司 $99）
3. 完成账号验证
4. 准备支付方式

#### Mac App Store

1. 访问 [Apple Developer](https://developer.apple.com/)
2. 注册开发者账号（$99/年）
3. 完成账号验证
4. 准备支付方式

### 3. 代码签名证书

#### Windows 代码签名

**获取代码签名证书**：

1. 选择证书颁发机构：
   - DigiCert
   - Sectigo
   - GlobalSign
   - 国内：天威诚信、沃通

2. 申请证书：
   - 个人证书：验证个人身份
   - 企业证书：验证企业信息

3. 验证流程：
   - 提交身份证明
   - 电话验证
   - 邮件验证

**配置 electron-builder**：

```yaml
win:
  certificateFile: path/to/certificate.pfx
  certificatePassword: your-password
  signingHashAlgorithms:
    - sha256
  signDlls: true
  rfc3161TimeStampServer: http://timestamp.digicert.com
  timeStampServer: http://timestamp.digicert.com
```

#### macOS 代码签名

**获取开发者证书**：

1. 登录 Apple Developer
2. 进入 Certificates, Identifiers & Profiles
3. 创建证书：
   - Developer ID Application
   - Developer ID Installer
   - Mac App Distribution
   - Mac Installer Distribution

**配置 electron-builder**：

```yaml
mac:
  hardenedRuntime: true
  gatekeeperAssess: false
  entitlements: build/entitlements.mac.plist
  entitlementsInherit: build/entitlements.mac.plist
  provisioningProfile: build/embedded.provisionprofile
  type: distribution
```

**创建 entitlements.mac.plist**：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>com.apple.security.cs.allow-jit</key>
    <true/>
    <key>com.apple.security.cs.allow-unsigned-executable-memory</key>
    <true/>
    <key>com.apple.security.cs.disable-library-validation</key>
    <true/>
    <key>com.apple.security.automation.apple-events</key>
    <true/>
  </dict>
</plist>
```

## Microsoft Store 发布

### 1. 创建应用

#### 登录 Partner Center

1. 访问 [Partner Center](https://partner.microsoft.com/dashboard)
2. 使用开发者账号登录
3. 点击"创建新应用"

#### 预留应用名称

1. 输入应用名称
2. 检查名称是否可用
3. 点击"预留产品名称"

### 2. 应用提交

#### 基本信息填写

1. **应用名称**：宠物服务平台
2. **应用类型**：桌面应用
3. **类别**：工具
4. **子类别**：生产力

#### 应用包上传

**构建 MSIX 包**：

```bash
# 安装 electron-windows-store
npm install -g electron-windows-store

# 构建 MSIX 包
electron-windows-store `
  --input-directory dist_electron `
  --output-directory dist_msix `
  --package-version 1.0.0.0 `
  --package-name PetShop `
  --package-display-name "宠物服务平台" `
  --package-description "宠物服务平台桌面应用" `
  --publisher "CN=YourCompanyName" `
  --windows-kit "C:\Program Files (x86)\Windows Kits\10\bin\10.0.19041.0\x64"
```

**上传 MSIX 包**：

1. 进入"包"页面
2. 点击"上传包"
3. 选择 `.msix` 或 `.msixbundle` 文件
4. 等待上传完成

#### 应用截图

上传应用截图：

- 至少 1 张截图
- 推荐尺寸：1366x768 或更高
- 支持格式：PNG、JPG
- 最大文件大小：20 MB

#### 应用描述

填写应用描述：

- **简短描述**（最多 200 字符）
- **详细描述**（最多 10000 字符）
- **功能特性**（最多 2000 字符）
- **新增功能**（版本更新说明）

#### 应用分级

填写分级问卷：

1. 应用内容类型
2. 年龄分级
3. 内容警告

#### 定价和可用性

1. **价格**：免费或付费
2. **市场**：选择发布市场
3. **可见性**：公开或私有
4. **分发选项**：Microsoft Store、批量购买

### 3. 提交审核

1. 检查所有必填项
2. 点击"提交到 Store"
3. 等待审核（通常 1-3 个工作日）

### 4. 审核状态

- **待提交**：尚未提交
- **在认证中**：正在审核
- **认证失败**：审核未通过，查看原因并修改
- **在 Store 中**：审核通过，已发布
- **已暂停**：应用已暂停

### 5. 常见审核失败原因

#### 1. 应用崩溃或无响应

**解决方案**：
- 测试应用稳定性
- 修复所有崩溃问题
- 提供错误日志

#### 2. 功能不完整

**解决方案**：
- 确保所有功能正常工作
- 移除未完成的功能
- 提供功能说明

#### 3. 隐私政策缺失

**解决方案**：
- 添加隐私政策 URL
- 确保隐私政策完整
- 说明数据收集和使用

#### 4. 应用描述不准确

**解决方案**：
- 更新应用描述
- 确保描述与实际功能一致
- 提供准确的应用截图

## Mac App Store 发布

### 1. 创建应用 ID

#### 登录 Apple Developer

1. 访问 [Apple Developer](https://developer.apple.com/account)
2. 进入 Certificates, Identifiers & Profiles
3. 点击 Identifiers
4. 点击 "+" 创建新标识符

#### 配置应用 ID

1. 选择 App IDs
2. 填写描述和 Bundle ID：
   - 描述：宠物服务平台
   - Bundle ID：com.petshop.app
3. 选择能力（Capabilities）：
   - App Sandbox
   - Hardened Runtime
   - 其他需要的能力
4. 点击 Continue
5. 点击 Register

### 2. 创建配置文件

#### 创建 Provisioning Profile

1. 进入 Profiles
2. 点击 "+" 创建新配置文件
3. 选择 Mac App Store
4. 选择 App ID
5. 选择证书
6. 选择设备（可选）
7. 命名并下载配置文件

#### 安装配置文件

```bash
# 将配置文件复制到 build 目录
cp ~/Downloads/PetShop.provisionprofile build/embedded.provisionprofile
```

### 3. 构建应用

#### 配置 electron-builder

```yaml
mac:
  target:
    - target: mas
      arch:
        - x64
        - arm64
  category: public.app-category.utilities
  hardenedRuntime: true
  gatekeeperAssess: false
  entitlements: build/entitlements.mac.plist
  entitlementsInherit: build/entitlements.mac.plist
  provisioningProfile: build/embedded.provisionprofile
  type: distribution
```

#### 构建 MAS 包

```bash
npm run build
electron-builder --mac mas
```

### 4. 上传应用

#### 使用 Transporter

1. 下载并安装 [Transporter](https://apps.apple.com/app/transporter/id1450874784)
2. 打开 Transporter
3. 点击 "+" 添加应用包（.pkg 文件）
4. 点击"交付"上传

#### 使用命令行

```bash
# 验证应用包
xcrun altool --validate-app -f dist_electron/宠物服务平台-1.0.0.pkg -u your-apple-id -p your-app-specific-password

# 上传应用包
xcrun altool --upload-app -f dist_electron/宠物服务平台-1.0.0.pkg -u your-apple-id -p your-app-specific-password
```

### 5. App Store Connect 配置

#### 创建应用记录

1. 访问 [App Store Connect](https://appstoreconnect.apple.com/)
2. 点击"我的 App"
3. 点击 "+" → "新建 App"
4. 填写应用信息：
   - 平台：macOS
   - 名称：宠物服务平台
   - 主要语言：简体中文
   - Bundle ID：com.petshop.app
   - SKU：petshop-desktop
5. 点击"创建"

#### 填写应用信息

1. **App 信息**：
   - 名称：宠物服务平台
   - 副标题：宠物服务一站式平台
   - 隐私政策 URL
   - 年龄分级

2. **定价和销售范围**：
   - 价格：免费或付费
   - 销售范围：选择国家和地区

3. **App 预览和截图**：
   - 上传应用截图（至少 1 张）
   - 上传应用预览视频（可选）

4. **推广**：
   - 推广文本（170 字符）
   - 描述（4000 字符）
   - 关键词（100 字符）
   - 支持 URL
   - 营销 URL

5. **App 审核信息**：
   - 联系信息
   - 审核备注
   - 附件

### 6. 提交审核

1. 点击"添加以供审核"
2. 选择构建版本
3. 点击"提交"
4. 等待审核（通常 1-3 个工作日）

### 7. 审核状态

- **准备提交**：尚未提交
- **等待审核**：等待审核中
- **正在审核**：正在审核
- **等待开发者操作**：需要开发者回复
- **准备销售**：审核通过，等待发布
- **可供销售**：已发布

### 8. 常见审核失败原因

#### 1. 违反 App Store 审核指南

**解决方案**：
- 阅读 [App Store 审核指南](https://developer.apple.com/app-store/review/guidelines/)
- 修改应用以符合指南要求
- 提供详细的审核说明

#### 2. 应用崩溃或存在 Bug

**解决方案**：
- 修复所有崩溃和 Bug
- 提供测试账号（如需要）
- 提供详细的测试步骤

#### 3. 缺少隐私政策

**解决方案**：
- 添加隐私政策 URL
- 确保隐私政策完整
- 说明数据收集和使用

#### 4. 应用描述不准确

**解决方案**：
- 更新应用描述
- 确保描述与实际功能一致
- 提供准确的应用截图

#### 5. 违反设计指南

**解决方案**：
- 阅读 [macOS 人机界面指南](https://developer.apple.com/design/human-interface-guidelines/macos/overview/themes/)
- 修改应用设计以符合指南
- 使用原生 UI 组件

## 自动更新配置

### 1. 使用 electron-updater

#### 安装依赖

```bash
npm install electron-updater
```

#### 配置 electron-builder

```yaml
publish:
  provider: github
  owner: petshop
  repo: petshop-desktop
  releaseType: release
```

#### 主进程代码

```typescript
import { autoUpdater } from 'electron-updater'
import { dialog } from 'electron'

export function setupAutoUpdater(): void {
  autoUpdater.logger = console
  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('checking-for-update', () => {
    console.log('Checking for update...')
  })

  autoUpdater.on('update-available', (info) => {
    console.log('Update available:', info.version)
    dialog
      .showMessageBox(mainWindow!, {
        type: 'info',
        title: '发现新版本',
        message: `发现新版本 ${info.version}，是否立即下载？`,
        buttons: ['立即下载', '稍后提醒'],
        defaultId: 0,
        cancelId: 1,
      })
      .then((result) => {
        if (result.response === 0) {
          autoUpdater.downloadUpdate()
        }
      })
  })

  autoUpdater.on('update-not-available', (info) => {
    console.log('Update not available:', info.version)
  })

  autoUpdater.on('download-progress', (progress) => {
    console.log(`Download progress: ${progress.percent}%`)
  })

  autoUpdater.on('update-downloaded', (info) => {
    console.log('Update downloaded:', info.version)
    dialog
      .showMessageBox(mainWindow!, {
        type: 'info',
        title: '更新已下载',
        message: `新版本 ${info.version} 已下载完成，是否立即安装？`,
        buttons: ['立即安装', '稍后安装'],
        defaultId: 0,
        cancelId: 1,
      })
      .then((result) => {
        if (result.response === 0) {
          autoUpdater.quitAndInstall()
        }
      })
  })

  autoUpdater.on('error', (error) => {
    console.error('Update error:', error)
  })

  autoUpdater.checkForUpdatesAndNotify()
}
```

### 2. GitHub Releases

#### 创建 GitHub Release

1. 进入 GitHub 仓库
2. 点击"Releases"
3. 点击"Draft a new release"
4. 填写版本信息：
   - Tag version: v1.0.0
   - Release title: 宠物服务平台 v1.0.0
   - 描述：更新说明
5. 上传构建文件：
   - Windows: .exe, .zip
   - macOS: .dmg, .zip
   - Linux: .AppImage, .deb, .tar.gz
6. 点击"Publish release"

#### 自动发布（GitHub Actions）

创建 `.github/workflows/release.yml`：

```yaml
name: Release

on:
  push:
    tags:
      - 'v*'

jobs:
  release:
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

      - name: Create Release
        uses: softprops/action-gh-release@v1
        if: startsWith(github.ref, 'refs/tags/')
        with:
          files: dist_electron/*
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### 3. 私有服务器

#### 配置私有更新服务器

```yaml
publish:
  provider: generic
  url: https://updates.pet-service.com
```

#### 搭建更新服务器

使用 [electron-release-server](https://github.com/ArekSredzki/electron-release-server)：

1. 安装并配置服务器
2. 上传构建文件
3. 配置应用更新 URL

### 4. 更新策略

#### 自动检查更新

```typescript
export function setupAutoUpdateCheck(): void {
  const ONE_HOUR = 60 * 60 * 1000

  setInterval(() => {
    autoUpdater.checkForUpdates()
  }, ONE_HOUR)
}
```

#### 手动检查更新

```typescript
export async function checkForUpdates(): Promise<void> {
  try {
    const result = await autoUpdater.checkForUpdates()
    if (result.updateInfo) {
      return result.updateInfo
    }
  } catch (error) {
    console.error('Failed to check for updates:', error)
    throw error
  }
}
```

## 发布清单

### 发布前检查

- [ ] 应用版本号已更新
- [ ] 应用已测试通过
- [ ] 应用已代码签名
- [ ] 应用截图已准备
- [ ] 应用描述已填写
- [ ] 隐私政策已准备
- [ ] 使用条款已准备
- [ ] 开发者账号已准备
- [ ] 代码签名证书已准备
- [ ] 应用 ID 已创建
- [ ] 配置文件已创建（macOS）

### 发布后检查

- [ ] 应用在商店中可见
- [ ] 应用下载和安装正常
- [ ] 应用功能正常
- [ ] 自动更新正常工作
- [ ] 用户反馈渠道畅通

## 总结

本文档详细介绍了宠物服务平台 Electron 桌面应用的应用商店发布流程，包括：

1. **发布前准备**：应用信息、开发者账号、代码签名证书
2. **Microsoft Store 发布**：创建应用、提交审核、常见问题
3. **Mac App Store 发布**：创建应用 ID、构建应用、上传应用、审核流程
4. **自动更新配置**：electron-updater、GitHub Releases、私有服务器
5. **发布清单**：发布前检查、发布后检查

按照本指南，可以将应用成功发布到各大应用商店，并配置自动更新功能。
