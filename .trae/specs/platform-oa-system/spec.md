# 平台端 OA 系统规范

## Why
为平台管理员提供一个完整的办公自动化 (OA) 系统，实现流程审批、公文管理、会议管理、任务管理和资料管理的数字化管理，提高平台运营效率和管理规范化。

## What Changes
- 新增流程审批模块：支持店铺入驻审批、商品审核审批、活动审批、费用审批、权限审批等多种审批类型
- 新增公文管理平台：实现平台通知、公告、规章制度、运营方案的发布、传阅和归档
- 新增会议管理系统：支持会议预约、通知、纪要和参会人员管理
- 新增任务管理系统：实现运营任务、审核任务、客服任务的分配、进度跟踪和统计分析
- 新增资料管理系统：支持培训资料、业务资料、合规资料的上传、分类、检索和权限控制
- 在平台首页左侧菜单添加 OA 系统入口

**BREAKING**: 需要新增多个数据库表来支持 OA 系统功能

## Impact
- 受影响的功能模块：
  - 平台管理端首页和导航菜单
  - 审批流程管理
  - 公文管理
  - 会议管理
  - 任务管理
  - 资料管理
- 受影响的代码：
  - 后端：新增 Controller、Service、Mapper、Entity、DTO 等
  - 前端：新增 Vue 页面组件和路由配置
  - 数据库：新增 10+ 个表

## ADDED Requirements

### Requirement: 流程审批管理
系统 SHALL 提供完整的流程审批功能，包括：
- 审批流程自定义配置（节点设置、审批人设置、流转规则）
- 多种审批类型（店铺入驻、商品审核、活动审批、费用审批、权限审批）
- 审批提醒（待办提醒、超时提醒）
- 审批记录查询和统计
- 审批流程可视化展示

#### Scenario: 提交审批
- **WHEN** 用户提交审批申请
- **THEN** 系统自动生成审批流程实例，通知第一节点审批人

#### Scenario: 审批处理
- **WHEN** 审批人收到待办通知
- **THEN** 审批人可以查看审批详情、通过、拒绝或转交

### Requirement: 公文管理
系统 SHALL 提供公文管理功能，包括：
- 公文发布（通知、公告、规章制度、运营方案）
- 公文传阅和阅读权限控制
- 公文归档和检索
- 公文阅读记录统计
- 公文修改、删除权限控制

#### Scenario: 发布公文
- **WHEN** 管理员发布公文
- **THEN** 系统保存公文并通知相关人员阅读

#### Scenario: 阅读公文
- **WHEN** 用户阅读公文
- **THEN** 系统记录阅读时间和状态

### Requirement: 会议管理
系统 SHALL 提供会议管理功能，包括：
- 会议预约和会议室管理
- 会议通知发送
- 会议签到和参会人员管理
- 会议纪要记录和归档
- 会议记录检索

#### Scenario: 预约会议
- **WHEN** 管理员预约会议
- **THEN** 系统检查会议室可用性并发送会议通知

#### Scenario: 参加会议
- **WHEN** 参会人员签到
- **THEN** 系统记录签到状态和时间

### Requirement: 任务管理
系统 SHALL 提供任务管理功能，包括：
- 任务创建和分配（运营任务、审核任务、客服任务）
- 任务进度跟踪和更新
- 任务提醒和延期预警
- 任务验收和评价
- 任务统计和分析报表
- 跨部门协作任务支持

#### Scenario: 创建任务
- **WHEN** 管理员创建任务
- **THEN** 系统分配任务给执行人并设置截止日期

#### Scenario: 更新任务进度
- **WHEN** 执行人更新任务进度
- **THEN** 系统记录进度并通知相关人员

### Requirement: 资料管理
系统 SHALL 提供资料管理功能，包括：
- 资料上传和分类管理
- 资料检索和下载
- 资料权限控制（按部门、角色、个人）
- 资料版本管理
- 资料备份和归档

#### Scenario: 上传资料
- **WHEN** 用户上传资料
- **THEN** 系统保存资料并设置访问权限

#### Scenario: 下载资料
- **WHEN** 用户请求下载资料
- **THEN** 系统验证权限后允许下载

## MODIFIED Requirements

### Requirement: 平台导航菜单
在平台管理端左侧菜单添加"OA 管理"一级菜单，包含以下子菜单：
- 流程审批
- 公文管理
- 会议管理
- 任务管理
- 资料管理

## REMOVED Requirements
无

## 数据库设计要求

### 新增数据表

1. **oa_approval_process** (审批流程定义表)
   - id, name, type, description, status, created_by, created_at

2. **oa_approval_node** (审批节点表)
   - id, process_id, node_name, node_order, approver_type, approver_id, created_at

3. **oa_approval_instance** (审批实例表)
   - id, process_id, title, applicant_id, current_node_id, status, created_at, finished_at

4. **oa_approval_record** (审批记录表)
   - id, instance_id, node_id, approver_id, action, comment, created_at

5. **oa_document** (公文表)
   - id, title, type, content, publisher_id, publish_time, status, view_count

6. **oa_document_read** (公文阅读记录表)
   - id, document_id, user_id, read_time, status

7. **oa_meeting** (会议表)
   - id, title, room_id, organizer_id, start_time, end_time, agenda, participants, minutes, status

8. **oa_meeting_room** (会议室表)
   - id, name, capacity, location, equipment, status

9. **oa_task** (任务表)
   - id, title, type, description, assigner_id, assignee_id, department, priority, status, deadline, progress

10. **oa_task_log** (任务日志表)
    - id, task_id, operator_id, action, content, created_at

11. **oa_material** (资料表)
    - id, title, type, category_id, file_path, file_size, uploader_id, download_count, status

12. **oa_material_category** (资料分类表)
    - id, name, parent_id, sort, status

## 技术实现要求

### 后端
- 使用 Spring Boot 3.2.0 + MyBatis-Plus
- RESTful API 设计
- JWT 认证和权限控制
- 文件上传使用本地存储或 OSS
- 支持审批流程的动态配置

### 前端
- Vue 3.5 + TypeScript
- Element Plus 2.13 组件库
- Pinia 状态管理
- 支持富文本编辑器（公文、会议纪要）
- 支持文件上传和预览
- 支持流程可视化展示

### 安全要求
- 所有 API 接口需要 JWT 认证
- 文件和资料访问需要权限验证
- 审批操作需要记录操作日志
- 敏感操作需要二次确认
