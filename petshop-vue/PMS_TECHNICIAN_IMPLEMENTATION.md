# PMS 技师管理前端实现说明

## 概述

已完成商家 PMS 系统技师/兽医管理页面的前端实现，包括 6 个核心页面组件和完整的 API 调用模块。

## 已创建的文件

### 1. 路由模块
- **文件**: `petshop-vue/src/router/modules/pms.ts`
- **说明**: PMS 技师管理路由配置模块
- **功能**: 定义了 6 个子路由（技师列表、编辑、排班、请假、考核、佣金）

### 2. API 调用模块
- **文件**: `petshop-vue/src/api/pms/technician.js`
- **说明**: 技师管理相关的 API 调用封装
- **功能**: 
  - 技师管理（CRUD + 技能管理）
  - 排班管理（CRUD）
  - 请假管理（CRUD + 审批）
  - 培训管理（CRUD）
  - 考核管理（CRUD）
  - 佣金管理（CRUD）

### 3. 页面组件（6 个）

#### 3.1 技师列表页
- **文件**: `petshop-vue/src/views/merchant/pms/technicians/index.vue`
- **功能**:
  - ✅ 技师统计卡片（总人数、在职人数、平均评分）
  - ✅ 技师表格（工号、姓名、类型、等级、服务次数、评分、电话、状态）
  - ✅ 搜索和筛选（姓名、类型、等级、状态）
  - ✅ 分页功能
  - ✅ 操作按钮（编辑、查看统计、禁用/启用、删除）
  - ✅ 添加技师按钮
  - ✅ 技师统计弹窗

#### 3.2 技师编辑页
- **文件**: `petshop-vue/src/views/merchant/pms/technicians/edit.vue`
- **功能**:
  - ✅ 基本信息表单（技师类型、工号、姓名、性别、电话、邮箱）
  - ✅ 技能等级设置（下拉选择）
  - ✅ 擅长领域（多选标签）
  - ✅ 资质证书（多选标签）
  - ✅ 个人简介（文本域）
  - ✅ 头像上传
  - ✅ 作品展示（多图上传）
  - ✅ 表单验证
  - ✅ 保存/取消按钮

#### 3.3 排班管理页
- **文件**: `petshop-vue/src/views/merchant/pms/technicians/schedule.vue`
- **功能**:
  - ✅ 日历视图（使用 FullCalendar）
  - ✅ 按技师筛选排班
  - ✅ 添加排班（选择技师、日期、时间段、排班类型）
  - ✅ 删除排班
  - ✅ 排班统计（工作时长、休息天数）
  - ✅ 排班类型（白班、晚班、全天、休息）
  - ✅ 不同排班类型颜色区分

#### 3.4 请假管理页
- **文件**: `petshop-vue/src/views/merchant/pms/technicians/leave.vue`
- **功能**:
  - ✅ 请假统计卡片（总申请数、待审批、已通过、已拒绝）
  - ✅ 请假列表（技师、类型、开始/结束时间、天数、事由、状态）
  - ✅ 请假筛选（技师、状态、类型、日期范围）
  - ✅ 审批请假（通过/拒绝）
  - ✅ 添加请假申请
  - ✅ 请假详情弹窗
  - ✅ 请假类型（事假、病假、年假、调休、婚假、产假）

#### 3.5 考核管理页
- **文件**: `petshop-vue/src/views/merchant/pms/technicians/assessment.vue`
- **功能**:
  - ✅ 考核统计卡片（平均分数、通过率、总考核数）
  - ✅ 考核记录列表（技师、类型、分数、等级、日期、考核人）
  - ✅ 考核筛选（技师、类型、日期范围）
  - ✅ 添加考核记录
  - ✅ 考核详情弹窗
  - ✅ 考核等级分布饼图（ECharts）
  - ✅ 考核趋势折线图（ECharts）
  - ✅ 考核类型（技能、理论、实操、综合、绩效）

#### 3.6 佣金管理页
- **文件**: `petshop-vue/src/views/merchant/pms/technicians/commission.vue`
- **功能**:
  - ✅ 佣金统计卡片（总收入、总佣金、待结算、服务次数）
  - ✅ 佣金结算列表（技师、周期、服务次数、总收入、佣金比例、应发佣金、状态）
  - ✅ 佣金筛选（技师、周期、状态、日期范围）
  - ✅ 创建佣金结算
  - ✅ 佣金详情弹窗
  - ✅ 导出报表按钮（功能开发中）
  - ✅ 结算周期（周结、月结、季结、年结）

## 需要安装的依赖

### FullCalendar 相关
```powershell
cd petshop-vue
npm install @fullcalendar/vue3 @fullcalendar/core @fullcalendar/daygrid @fullcalendar/timegrid @fullcalendar/interaction
```

### 中文语言包
FullCalendar 已内置中文语言包，无需额外安装。

## 路由配置

已在主路由配置中导入 PMS 路由模块：

```typescript
// petshop-vue/src/router/index.ts
import PMSRoutes from './modules/pms'

// 在商家路由 children 中添加
...PMSRoutes.children,
```

## 访问路径

所有 PMS 技师管理页面的访问路径：

1. **技师列表**: `/merchant/pms/technicians`
2. **技师编辑**: `/merchant/pms/technicians/edit`
3. **排班管理**: `/merchant/pms/technicians/schedule`
4. **请假管理**: `/merchant/pms/technicians/leave`
5. **考核管理**: `/merchant/pms/technicians/assessment`
6. **佣金管理**: `/merchant/pms/technicians/commission`

## 后端 API 接口

所有接口基于后端 `PmsTechnicianController` 提供的 RESTful API：

### 技师管理
- `GET /api/merchant/pms/technicians` - 获取技师列表
- `GET /api/merchant/pms/technicians/{id}` - 获取技师详情
- `POST /api/merchant/pms/technicians` - 创建技师
- `PUT /api/merchant/pms/technicians/{id}` - 更新技师
- `DELETE /api/merchant/pms/technicians/{id}` - 删除技师
- `GET /api/merchant/pms/technicians/{id}/skills` - 获取技师技能
- `PUT /api/merchant/pms/technicians/{id}/skills` - 更新技师技能

### 排班管理
- `GET /api/merchant/pms/technicians/schedules` - 获取排班列表
- `POST /api/merchant/pms/technicians/schedules` - 创建排班
- `DELETE /api/merchant/pms/technicians/schedules/{id}` - 删除排班

### 请假管理
- `GET /api/merchant/pms/technicians/leaves` - 获取请假列表
- `POST /api/merchant/pms/technicians/leaves` - 创建请假
- `PUT /api/merchant/pms/technicians/leaves/{id}` - 审批请假

### 培训管理
- `GET /api/merchant/pms/technicians/trainings` - 获取培训记录
- `POST /api/merchant/pms/technicians/trainings` - 创建培训

### 考核管理
- `GET /api/merchant/pms/technicians/assessments` - 获取考核记录
- `POST /api/merchant/pms/technicians/assessments` - 创建考核

### 佣金管理
- `GET /api/merchant/pms/technicians/commissions` - 获取佣金记录
- `POST /api/merchant/pms/technicians/commissions` - 创建佣金

## 技术特点

### 1. Vue 3 Composition API
所有组件使用 `<script setup lang="ts">` 语法，采用响应式 API。

### 2. TypeScript 类型安全
所有接口数据都定义了 TypeScript 接口类型。

### 3. Element Plus 组件库
使用 Element Plus 的表格、表单、对话框、统计卡片等组件。

### 4. ECharts 数据可视化
考核管理页面使用 ECharts 展示统计图表。

### 5. FullCalendar 日历组件
排班管理页面使用 FullCalendar 展示日历视图。

### 6. 响应式设计
所有页面适配不同屏幕尺寸。

### 7. 表单验证
所有表单都实现了前端验证规则。

### 8. 错误处理
完善的错误提示和异常处理机制。

## 使用说明

### 安装依赖
```powershell
cd petshop-vue
npm install
```

### 安装 FullCalendar（如需要）
```powershell
npm install @fullcalendar/vue3 @fullcalendar/core @fullcalendar/daygrid @fullcalendar/timegrid @fullcalendar/interaction
```

### 启动开发服务器
```powershell
npm run dev
```

### 访问页面
在商家端登录后，访问 `/merchant/pms/technicians` 即可进入技师管理页面。

## 待完善功能

1. **导出功能**: 佣金报表导出功能需要后端支持
2. **图片上传**: 目前使用本地预览，需要对接后端文件上传接口
3. **权限控制**: 需要根据后端返回的权限控制按钮显示
4. **批量操作**: 部分页面可添加批量操作功能
5. **更多统计图表**: 可在首页添加更多数据可视化图表

## 注意事项

1. **代理配置**: 确保前端开发环境的 API 代理配置正确
2. **JWT 认证**: 所有 API 请求需要携带 JWT token
3. **权限验证**: 后端接口需要相应的权限才能访问
4. **数据格式**: 日期时间格式统一使用 `YYYY-MM-DD` 或 `HH:mm`
5. **错误提示**: 所有错误都有中文提示信息

## 开发团队

如有问题，请联系开发团队或查看相关文档。
