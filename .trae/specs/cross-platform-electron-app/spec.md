# 跨平台 Electron 桌面应用 Spec

## Why
将现有 Vue 前端应用改造为基于 Electron 的跨平台桌面应用程序，实现 Windows、Linux 和 macOS 三平台完全适配，同时将所有系统页面统一改造为移动端风格界面设计，提供原生桌面应用体验和触控友好的用户界面。

## What Changes
- **新增 Electron 主进程架构**：创建 Electron 主进程、预加载脚本和窗口管理系统
- **构建系统改造**：集成 electron-builder 实现三平台（Windows/Linux/macOS）打包构建
- **API 通信机制**：实现与后端系统的完整数据交互，支持开发/生产环境配置
- **移动端 UI 全面重构**：**BREAKING** - 所有页面（商家端、用户端、平台端）改为移动端风格
- **响应式布局系统**：采用移动优先设计，支持触控交互、手势操作和小屏幕优化
- **子代理并行构建**：实现多进程并发处理构建流程，显著提高构建效率
- **完整测试体系**：单元测试（覆盖率≥80%）、集成测试、跨平台兼容性测试

## Impact
- **受影响的前端架构**: Vue 3 + Vite + Electron + electron-builder
- **受影响的代码**: 
  - 新增：`electron/` 目录（主进程、预加载脚本、构建配置）
  - 修改：`petshop-vue/src/views/` 所有页面组件（移动端风格改造）
  - 修改：`petshop-vue/src/components/` 公共组件（移动端适配）
  - 修改：`petshop-vue/package.json`（添加 Electron 依赖和构建脚本）
  - 新增：构建配置文件（electron-builder 配置）
  - 新增：测试配置文件（单元测试、集成测试、E2E测试）
- **后端接口**: 无需修改，保持现有 API 契约
- **性能指标**: 启动时间≤5秒，内存占用峰值≤500MB

## ADDED Requirements

### Requirement: Electron 主进程架构
系统 SHALL 提供 Electron 主进程，负责：
- 创建和管理应用窗口（支持多窗口管理）
- 处理系统级事件（菜单、通知、文件系统、系统托盘等）
- 管理预加载脚本和 IPC 通信
- 支持三平台（Windows、Linux、macOS）原生特性
- 实现应用生命周期管理（启动、退出、更新）

#### Scenario: 应用启动
- **WHEN** 用户启动桌面应用
- **THEN** Electron 主进程创建窗口并加载 Vue 应用，窗口尺寸自适应且支持移动端布局，启动时间不超过5秒

#### Scenario: 系统托盘集成
- **WHEN** 应用最小化到系统托盘
- **THEN** 应用在后台运行，通过托盘图标可快速恢复窗口

### Requirement: 跨平台构建系统
系统 SHALL 提供基于 electron-builder 的构建系统，支持：
- Windows: x64 和 arm64 架构，生成 .exe 和 .msi 安装包
- Linux: x64 架构，生成 .AppImage 和 .deb 包
- macOS: Intel 和 Apple Silicon，生成 .dmg 和 .pkg 包
- 代码签名和自动更新（可选）
- 多平台并行构建

#### Scenario: 构建发布版本
- **WHEN** 执行构建命令
- **THEN** 生成目标平台安装包，包含完整应用和运行时，构建过程支持多进程并行处理

#### Scenario: 多平台并行构建
- **WHEN** 执行多平台构建命令
- **THEN** 同时启动多个构建进程，分别处理不同平台打包，显著提高构建效率

### Requirement: 移动端 UI 设计系统
系统 SHALL 将所有页面（商家端、用户端、平台端）改造为移动端风格：
- 采用响应式布局，优先适配移动设备屏幕（320px-768px）
- 触控友好的交互元素（最小触控区域 44x44px）
- 适合小屏幕的组件排列和导航设计
- 统一的视觉风格和用户体验
- 手势操作支持（滑动、捏合、长按等）

#### Scenario: 页面展示
- **WHEN** 用户访问任意页面
- **THEN** 页面以移动端风格渲染，支持触控操作和响应式布局，所有交互元素触控友好

#### Scenario: 手势操作
- **WHEN** 用户在触控设备上进行滑动、捏合等手势
- **THEN** 系统正确识别手势并执行相应操作（如滑动删除、双指缩放等）

### Requirement: API 通信保持
系统 SHALL 保持与后端系统的完整 API 通信：
- 开发环境：通过 Vite 代理转发到 localhost:8080
- 生产环境：支持配置 API 基础 URL
- 错误处理和重试机制
- JWT 认证和会话管理
- 离线缓存支持（可选）

#### Scenario: API 请求
- **WHEN** 前端发起 API 请求
- **THEN** 请求正确发送到后端并返回响应，支持错误处理和自动重试

#### Scenario: 网络异常处理
- **WHEN** 网络连接异常或后端服务不可用
- **THEN** 系统显示友好的错误提示，并支持离线缓存功能（如已启用）

### Requirement: 子代理并行构建
系统 SHALL 支持多进程并发构建：
- 并行处理不同平台的打包任务
- 独立的构建进程管理
- 构建进度实时监控
- 错误隔离和重试机制
- 构建日志聚合展示

#### Scenario: 并行构建
- **WHEN** 执行多平台构建
- **THEN** 同时启动多个构建进程，分别处理不同平台打包，构建时间显著缩短

### Requirement: 完整测试体系
系统 SHALL 提供完整的测试体系：
- 单元测试：代码覆盖率不低于 80%
- 集成测试：验证模块间交互
- E2E 测试：验证核心业务流程
- 跨平台兼容性测试：在各目标平台的不同版本上验证
- 性能测试：启动时间≤5秒，内存占用峰值≤500MB

#### Scenario: 单元测试
- **WHEN** 执行单元测试
- **THEN** 所有测试通过，代码覆盖率报告显示覆盖率≥80%

#### Scenario: 跨平台兼容性测试
- **WHEN** 在 Windows/Linux/macOS 平台上运行应用
- **THEN** 应用功能完整、界面一致、性能达标

#### Scenario: 性能测试
- **WHEN** 启动应用并监控性能指标
- **THEN** 启动时间≤5秒，内存占用峰值≤500MB，渲染性能稳定

## MODIFIED Requirements

### Requirement: 前端开发流程
**完整修改后的要求**:
前端开发需同时支持浏览器开发和 Electron 桌面应用：
- `npm run dev`: Vite 开发服务器（浏览器）
- `npm run electron:dev`: Electron 开发模式
- `npm run electron:build`: 构建桌面应用安装包（支持单平台或多平台）
- `npm run electron:build:all`: 构建所有平台安装包（并行构建）
- `npm run test`: 运行单元测试
- `npm run test:e2e`: 运行 E2E 测试
- `npm run test:coverage`: 生成测试覆盖率报告

### Requirement: 前端组件设计
**完整修改后的要求**:
所有前端组件需遵循移动端设计规范：
- 采用移动优先的响应式设计
- 触控友好的交互元素（最小触控区域 44x44px）
- 支持手势操作（滑动、捏合、长按等）
- 适配不同屏幕尺寸（320px-1920px）
- 统一的视觉风格和交互体验

## REMOVED Requirements

### Requirement: 纯 Web 应用部署
**原因**: 本项目现在同时支持 Web 和桌面应用两种部署方式
**迁移**: Web 部署仍然保留，通过 `npm run build` 构建静态文件

### Requirement: 桌面端优先设计
**原因**: 所有页面统一改造为移动端风格设计
**迁移**: 现有桌面端组件需重构为移动端风格，支持响应式布局
