# PMS 预约管理系统 - 快速参考指南

## 路由速查表

| 页面名称 | 路由路径 | 组件路径 | 说明 |
|---------|---------|---------|------|
| 预约列表 | `/merchant/pms-appointments` | `views/merchant/appointments/index.vue` | 预约管理主页面 |
| 预约日历 | `/merchant/pms-appointments/calendar` | `views/merchant/appointments/calendar.vue` | 日历视图 |
| 预约编辑 | `/merchant/pms-appointments/edit/:id?` | `views/merchant/appointments/edit.vue` | 新增/编辑预约 |
| 排队管理 | `/merchant/pms-appointments/queue` | `views/merchant/appointments/queue.vue` | 排队叫号 |
| 预约分配 | `/merchant/pms-appointments/allocation` | `views/merchant/appointments/allocation.vue` | 技师分配 |

---

## API 接口速查表

### 基础操作

```typescript
// 获取预约列表
getAppointmentList({
  page: 1,
  pageSize: 10,
  status: 'pending',      // 可选：pending/confirmed/checked_in/in_service/completed/cancelled
  source: 'online',       // 可选：online/offline/phone
  keyword: '张三',        // 可选：搜索关键词
  startDate: '2024-01-01', // 可选：开始日期
  endDate: '2024-01-31'    // 可选：结束日期
})

// 获取预约详情
getAppointmentDetail(1)

// 创建预约
createAppointment({
  userName: '张三',
  userPhone: '13800138000',
  petName: '豆豆',
  serviceItemId: 1,
  appointmentTime: '2024-01-15 10:00:00',
  duration: 60,
  totalPrice: 198.00,
  source: 'online',
  remark: '备注信息'
})

// 更新预约
updateAppointment(1, {
  status: 'confirmed',
  remark: '更新备注'
})

// 取消预约
cancelAppointment(1, '客户临时有事')

// 确认预约
confirmAppointment(1)
```

### 排队管理

```typescript
// 获取排队列表
getAppointmentQueue()

// 叫号
callNumber(1)

// 完成服务
completeService(1)

// 开始排队
startQueue(1)
```

### 技师分配

```typescript
// 分配技师/兽医
allocateTechnician(1, {
  technicianId: 1,
  technicianName: '张技师'
  // 或
  veterinarianId: 3,
  veterinarianName: '王兽医'
})
```

### 其他功能

```typescript
// 发送提醒
sendReminder(1, {
  type: 'sms',
  content: '您的预约即将开始'
})

// 获取日历数据
getCalendarData({
  startDate: '2024-01-01',
  endDate: '2024-01-31'
})

// 获取统计数据
getAppointmentStats({
  startDate: '2024-01-01',
  endDate: '2024-01-31'
})

// 获取异常列表
getExceptions('pending')

// 上报异常
reportException(1, {
  type: 'no_show',
  description: '客户未到场'
})
```

---

## Pinia Store 使用指南

### 引入 Store

```typescript
import { useAppointmentStore } from '@/stores/appointment'

const appointmentStore = useAppointmentStore()
```

### 读取数据

```typescript
// 预约列表
const appointments = appointmentStore.appointments

// 当前预约
const current = appointmentStore.currentAppointment

// 统计数据
const stats = appointmentStore.stats

// 加载状态
const loading = appointmentStore.loading

// 错误信息
const error = appointmentStore.error

// 筛选状态
const filterStatus = appointmentStore.filterStatus

// 搜索关键词
const searchKeyword = appointmentStore.searchKeyword

// 日期范围
const dateRange = appointmentStore.selectedDateRange
```

### 使用计算属性

```typescript
// 过滤后的预约列表
const filtered = appointmentStore.filteredAppointments

// 今日预约
const today = appointmentStore.todayAppointments

// 今日统计
const todayStats = appointmentStore.todayStats

// 排队数量
const queueCount = appointmentStore.queueCount
```

### 调用方法

```typescript
// 设置预约列表
appointmentStore.setAppointments(list)

// 添加预约
appointmentStore.addAppointment(newAppointment)

// 更新预约
appointmentStore.updateAppointment(1, { status: 'confirmed' })

// 删除预约
appointmentStore.removeAppointment(1)

// 设置当前预约
appointmentStore.setCurrentAppointment(appointment)

// 设置统计数据
appointmentStore.setStats(stats)

// 设置加载状态
appointmentStore.setLoading(true)

// 设置错误
appointmentStore.setError('错误信息')

// 设置筛选状态
appointmentStore.setFilterStatus('pending')

// 设置搜索关键词
appointmentStore.setSearchKeyword('张三')

// 设置日期范围
appointmentStore.setDateRange(['2024-01-01', '2024-01-31'])

// 清空所有数据
appointmentStore.clearAll()
```

---

## 状态枚举值

### AppointmentStatus (预约状态)

| 值 | 说明 | 标签颜色 |
|---|---|---|
| `pending` | 待确认 | 黄色 (warning) |
| `confirmed` | 已确认 | 蓝色 (primary) |
| `checked_in` | 排队中 | 黄色 (warning) |
| `in_service` | 服务中 | 蓝色 (primary) |
| `completed` | 已完成 | 绿色 (success) |
| `cancelled` | 已取消 | 灰色 (info) |

### AppointmentSource (预约来源)

| 值 | 说明 |
|---|---|
| `online` | 线上预约 |
| `offline` | 到店预约 |
| `phone` | 电话预约 |

---

## 页面功能速查

### 预约列表页 (index.vue)

**快捷操作**:
- 点击 Tab 切换筛选状态
- 输入关键词后按回车搜索
- 点击"刷新"按钮重新加载
- 点击"导出"按钮导出 CSV
- 点击"排队管理"跳转到排队页
- 点击"日历视图"跳转到日历页
- 点击"预约分配"跳转到分配页

**表格操作**:
- 详情 - 查看预约详细信息
- 编辑 - 跳转到编辑页
- 确认 - 确认预约 (仅 pending 状态)
- 叫号 - 叫号 (仅 checked_in 状态)
- 完成 - 完成服务 (仅 in_service 状态)
- 取消 - 取消预约 (仅 pending/confirmed 状态)

---

### 预约日历页 (calendar.vue)

**快捷操作**:
- 点击"月/周"切换视图模式
- 点击"上月/下月"切换月份
- 点击"今天"回到当前月份
- 点击日期格子查看当天预约
- 点击"详情"跳转到编辑页

---

### 预约编辑页 (edit.vue)

**表单字段**:
- 用户名称 (必填)
- 用户电话 (必填)
- 宠物名称 (必填)
- 服务项目 (必填)
- 服务时长 (必填，15 分钟倍数)
- 预约时间 (必填)
- 预约来源 (默认：到店)
- 预约状态 (默认：待确认)
- 分配技师 (可选)
- 服务总价 (必填)
- 备注 (可选)

**操作按钮**:
- 保存 - 保存并提交
- 取消 - 返回列表

---

### 排队管理页 (queue.vue)

**统计卡片**:
- 今日排队总数
- 等待中数量
- 服务中数量

**等待队列 Tab**:
- 叫号 - 开始服务
- 跳过 - 跳过排队

**服务中 Tab**:
- 完成服务 - 结束服务

**自动刷新**: 每 10 秒自动刷新

---

### 预约分配页 (allocation.vue)

**左侧 - 待分配预约**:
- 显示未分配技师/兽医的预约
- 点击"分配"打开分配弹窗

**右侧 - 技师状态**:
- 显示技师姓名、角色、技能
- 绿色标签 - 空闲
- 黄色标签 - 忙碌
- 显示当前服务信息

**右侧 - 分配历史**:
- 显示最近的分配记录

**分配弹窗**:
- 显示预约信息
- 选择美容师/兽医
- 确认分配

---

## Mock 数据使用

### 开发环境使用 Mock

```typescript
// 在 main.ts 或 vite.config.ts 中配置
import { mockAppointments } from '@/mock/pms/appointment'

// 使用 Mock 数据
const appointments = await mockGetAppointmentList()
```

### Mock 数据说明

- `mockAppointments` - 7 条预约数据
- `mockCalendarAppointments` - 5 条日历数据
- `mockQueueInfo` - 2 条排队数据
- `mockAppointmentStats` - 统计数据

---

## 常见问题

### Q1: 如何添加新的预约状态？

A: 
1. 在 `appointment.ts` 中添加状态到 `AppointmentStatus` 类型
2. 在页面组件中更新 `statusTabs` 数组
3. 在 `getStatusType` 和 `getStatusText` 函数中添加映射

### Q2: 如何修改刷新间隔？

A: 
- 预约列表：修改 `startAutoRefresh` 中的 `30000` (30 秒)
- 排队管理：修改 `startAutoRefresh` 中的 `10000` (10 秒)

### Q3: 如何导出 Excel?

A: 
- 当前实现为 CSV 格式导出
- 点击"导出"按钮即可
- 文件会自动下载为 `预约订单_YYYY-MM-DD_HH-mm.csv`

### Q4: 如何使用 Pinia Store?

A: 
```typescript
import { useAppointmentStore } from '@/stores/appointment'
const store = useAppointmentStore()
// 使用 store 中的数据和方法
```

### Q5: 如何集成 WebSocket?

A: 
1. 创建 WebSocket 连接
2. 监听预约状态变更消息
3. 收到消息后调用 Store 的 update 方法
4. 替换定时轮询逻辑

---

## 技术栈

- **框架**: Vue 3.5 + TypeScript
- **UI 库**: Element Plus 2.13
- **状态管理**: Pinia 3.x
- **路由**: Vue Router 5.x
- **日期处理**: Day.js
- **构建工具**: Vite 8.x

---

## 相关文档

- [完整实现文档](./pms-appointments-implementation.md)
- [后端 API 文档](../../src/main/java/com/petshop/controller/api/PmsAppointmentController.java)
- [项目规则](../.trae/rules/project_rules.md)

---

**最后更新**: 2026-04-26
