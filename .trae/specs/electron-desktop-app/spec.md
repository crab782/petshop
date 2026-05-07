# Electron 桌面应用程序 Spec

## Why
将现有 Vue 前端应用改造为基于 Electron 的跨平台桌面应用程序，实现 Windows、Linux 和 macOS 三平台完全适配，同时统一所有端点为移动端风格界面设计，提供原生桌面应用体验。

## What Changes
- **新增 Electron 主进程架构**：创建 Electron 主进程、预加载脚本和窗口管理
- **构建系统改造**：集成 electron-builder 实现三平台打包构建
- **API 通信机制**：保持与后端系统的完整数据交互，支持开发/生产环境配置
- **移动端 UI 重构**：**BREAKING** - 所有页面（商家端、用户端、平台端）改为移动端风格
- **响应式布局**：采用移动优先设计，支持触控交互和小屏幕优化
- **子代理并行生成**：多进程并发处理构建流程，提高构建效率

## Impact
- **受影响的前端架构**: Vue 3 + Vite + Electron + electron-builder
- **受影响的代码**: 
  - 新增：`electron/` 目录（主进程、预加载脚本）
  - 修改：`petshop-vue/` 所有页面组件（移动端风格改造）
  - 修改：`petshop-vue/package.json`（添加 Electron 依赖和脚本）
  - 新增：构建配置文件（electron-builder 配置）
- **后端接口**: 无需修改，保持现有 API 契约

## ADDED Requirements

### Requirement: Electron 主进程架构
系统 SHALL 提供 Electron 主进程，负责：
- 创建和管理应用窗口
- 处理系统级事件（菜单、通知、文件系统等）
- 管理预加载脚本和 IPC 通信
- 支持三平台（Windows、Linux、macOS）原生特性

#### Scenario: 应用启动
- **WHEN** 用户启动桌面应用
- **THEN** Electron 主进程创建窗口并加载 Vue 应用，窗口尺寸自适应且支持移动端布局

### Requirement: 跨平台构建系统
系统 SHALL 提供基于 electron-builder 的构建系统，支持：
- Windows: x64 和 arm64 架构，生成 .exe 和 .msi 安装包
- Linux: x64 架构，生成 .AppImage 和 .deb 包
- macOS: Intel 和 Apple Silicon，生成 .dmg 和 .pkg 包
- 代码签名和自动更新（可选）

#### Scenario: 构建发布版本
- **WHEN** 执行构建命令
- **THEN** 生成目标平台安装包，包含完整应用和运行时

### Requirement: 移动端 UI 设计
系统 SHALL 将所有页面（商家端、用户端、平台端）改造为移动端风格：
- 采用响应式布局，优先适配移动设备屏幕
- 触控友好的交互元素（大按钮、滑动手势等）
- 适合小屏幕的组件排列和导航设计
- 统一的视觉风格和用户体验

#### Scenario: 页面展示
- **WHEN** 用户访问任意页面
- **THEN** 页面以移动端风格渲染，支持触控操作和响应式布局

### Requirement: API 通信保持
系统 SHALL 保持与后端系统的完整 API 通信：
- 开发环境：通过 Vite 代理转发到 localhost:8080
- 生产环境：支持配置 API 基础 URL
- 错误处理和重试机制
- JWT 认证和会话管理

#### Scenario: API 请求
- **WHEN** 前端发起 API 请求
- **THEN** 请求正确发送到后端并返回响应，支持错误处理

### Requirement: 子代理并行构建
系统 SHALL 支持多进程并发构建：
- 并行处理不同平台的打包任务
- 独立的构建进程管理
- 构建进度实时监控
- 错误隔离和重试机制

#### Scenario: 并行构建
- **WHEN** 执行多平台构建
- **THEN** 同时启动多个构建进程，分别处理不同平台打包

## MODIFIED Requirements

### Requirement: 前端开发流程
**完整修改后的要求**:
前端开发需同时支持浏览器开发和 Electron 桌面应用：
- `npm run dev`: Vite 开发服务器（浏览器）
- `npm run electron:dev`: Electron 开发模式
- `npm run electron:build`: 构建桌面应用安装包

## REMOVED Requirements

### Requirement: 纯 Web 应用部署
**原因**: 本项目现在同时支持 Web 和桌面应用两种部署方式
**迁移**: Web 部署仍然保留，通过 `npm run build` 构建静态文件
