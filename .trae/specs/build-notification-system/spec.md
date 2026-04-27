# 消息推送系统 Spec

## Why
当前系统缺乏统一的消息推送机制，用户无法及时收到重要通知。需要构建一个集成站内信、邮件、短信的多渠道通知系统，提升用户体验和系统通知效率。

## What Changes
- **新增消息推送模块**: 支持站内信、邮件、短信三种渠道
- **消息模板管理**: 可配置的消息模板，支持变量替换
- **发送状态追踪**: 记录每条消息的发送状态和回执
- **用户偏好设置**: 用户可自定义接收偏好和免打扰设置
- **消息历史记录**: 完整的消息历史查询和统计

## Impact
- **Affected specs**: 用户系统、OA 系统、订单系统、支付系统
- **Affected code**: 
  - 后端：新增 Message、Template、SendRecord 相关 Entity/Service/Controller
  - 前端：新增消息中心页面
  - 数据库：新增 message、template、send_record 等表
  - 第三方集成：邮件服务、短信服务

## ADDED Requirements

### Requirement: 多渠道消息发送
The system SHALL provide multi-channel messaging:
- 站内信 - 系统内消息，实时推送
- 邮件通知 - 支持 HTML 格式，带附件
- 短信通知 - 支持国内主流短信服务商
- 渠道优先级设置 - 可配置发送渠道优先级
- 失败重试机制 - 发送失败自动重试

#### Scenario: 发送消息
- **WHEN** 系统需要发送通知时
- **THEN** 根据用户偏好选择渠道，记录发送状态，支持失败重试

### Requirement: 消息模板管理
The system SHALL provide message template management:
- 模板分类 - 按业务场景分类（订单、支付、系统等）
- 模板变量 - 支持动态变量替换（如{userName}、{orderNo}）
- 模板版本 - 支持模板版本管理
- 模板预览 - 发送前预览效果
- 模板启用/禁用 - 控制模板可用性

#### Scenario: 创建模板
- **WHEN** 管理员创建消息模板时
- **THEN** 可以定义变量、设置渠道、预览效果

### Requirement: 发送状态追踪
The system SHALL provide delivery tracking:
- 发送状态 - pending/sent/delivered/failed
- 发送时间 - 记录发送时间戳
- 送达回执 - 邮件已读回执、短信送达回执
- 点击追踪 - 消息链接点击统计
- 失败原因 - 记录失败详细信息

#### Scenario: 追踪消息
- **WHEN** 管理员查看消息发送状态时
- **THEN** 可以看到详细的发送过程和回执信息

### Requirement: 用户接收偏好
The system SHALL provide user preference settings:
- 渠道偏好 - 选择接收渠道（站内信/邮件/短信）
- 消息类型偏好 - 选择接收的消息类型
- 免打扰设置 - 设置免打扰时间段
- 消息分组 - 按类型分组管理
- 一键已读 - 批量标记已读

#### Scenario: 设置偏好
- **WHEN** 用户设置消息偏好时
- **THEN** 可以自定义接收渠道和免打扰时间

### Requirement: 消息历史记录
The system SHALL provide message history:
- 消息列表 - 按时间倒序展示
- 消息搜索 - 支持关键词、类型、时间筛选
- 消息分类 - 未读/已读/重要/普通
- 消息统计 - 未读数量、类型统计
- 消息导出 - 支持导出历史记录

#### Scenario: 查询历史
- **WHEN** 用户查看消息历史时
- **THEN** 可以搜索、筛选、导出消息记录

## MODIFIED Requirements

### Requirement: 用户中心
The system SHALL provide message center entry:
- 在用户中心添加"消息中心"入口
- 显示未读消息数量提醒
- 支持快速标记已读
