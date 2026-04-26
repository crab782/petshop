# BI 实时数据服务实现文档

## 概述

本文档描述了 BI 实时数据后端服务的完整实现，包括实时数据计算、地域数据分析、预警自动处置和商家权重管理四大核心服务。

## 实现的服务类

### 2.1 BiRealtimeService - 实时数据计算服务

**接口**: `BiRealtimeService.java`  
**实现**: `BiRealtimeServiceImpl.java`

#### 核心功能

1. **实时 GMV 计算**
   - 查询当日订单数据
   - 计算总 GMV、订单数、平均订单价值
   - Redis 缓存 (5 秒 TTL)

2. **实时订单统计**
   - 按状态统计：待处理、已支付、已发货、已完成、已取消
   - 按来源统计
   - 实时更新

3. **活跃商户计算**
   - 统计有订单/服务的商户
   - 计算商户活跃度

4. **用户留存计算**
   - 次日留存率
   - 7 日留存率
   - 30 日留存率

#### 定时任务
- `@Scheduled(fixedRate = 5000)`: 每 5 秒刷新实时数据

#### Redis 缓存键
```
bi:realtime:gmv                 - 实时 GMV
bi:realtime:orders              - 实时订单
bi:realtime:merchants           - 活跃商户
bi:realtime:retention           - 用户留存
bi:realtime:metrics:{type}      - 实时指标
```

---

### 2.2 BiRegionService - 地域数据服务

**接口**: `BiRegionService.java`  
**实现**: `BiRegionServiceImpl.java`

#### 核心功能

1. **地域统计聚合**
   - 支持省/市/区三级地域统计
   - 支持销售额/订单数/用户数等指标
   - 按地域级别和指标类型查询

2. **异常检测**
   - 检测销售额增长超过 300% 的地区
   - 检测订单量激增
   - 自动标记异常地区

3. **地域钻取**
   - 支持从省到市到区的钻取查询
   - 返回详细的地域数据

#### 定时任务
- `@Scheduled(fixedRate = 600000)`: 每 10 分钟刷新地域数据

#### Redis 缓存键
```
bi:region:stats:{level}:{metric}     - 地域统计
bi:region:anomalies:{start}:{end}    - 地域异常
```

---

### 2.3 BiAlertActionService - 预警自动处置服务

**接口**: `BiAlertActionService.java`  
**实现**: `BiAlertActionServiceImpl.java`

#### 核心功能

1. **预警触发**
   - 根据告警日志触发处置动作
   - 记录处置过程和结果

2. **自动处置动作**
   - **DEMOTE**: 商家降权
     - 降低搜索权重
     - 设置惩罚分数
   - **FREEZE**: 冻结商家
     - 修改商家状态为 frozen
     - 清零权重分数
   - **REMOVE_PRODUCT**: 下架商品
     - 修改商品状态为 deleted

3. **处置确认**
   - 支持人工确认处置
   - 记录确认人和确认时间

4. **处置撤销**
   - 支持撤销已执行的处置
   - 自动恢复商家权重/状态

#### 增强功能：BiAlertServiceImpl

**新增实时预警检测**:
- `@Scheduled(fixedRate = 10000)`: 每 10 秒检测一次
- **商家投诉率监控**: 投诉率 > 5% 触发预警
- **订单量下降监控**: 订单量下降 > 50% 触发预警

---

### 2.4 MerchantWeightService - 店铺权重服务

**接口**: `MerchantWeightService.java`  
**实现**: `MerchantWeightServiceImpl.java`

#### 核心功能

1. **商家权重计算**
   - 权重分数 (0-100)
   - 搜索权重 (0-100)
   - 惩罚分数 (0-100)

2. **降权处罚**
   - 支持按比例降权
   - 支持设置处罚天数
   - 自动计算搜索权重

3. **权重恢复**
   - 恢复商家权重到 100
   - 清除惩罚记录
   - 恢复商家状态

4. **权重查询**
   - 查询单个商家权重
   - 查询所有商家权重
   - 支持按状态筛选

#### 权重计算公式
```
weight_score = 100 - penalty_score
search_weight = max(0, weight_score)
```

---

## 数据库表结构

### bi_merchant_weight (商家权重表)
```sql
- id: 主键
- merchant_id: 商家 ID
- weight_score: 权重分数
- search_weight: 搜索权重
- penalty_score: 惩罚分数
- penalty_reason: 处罚原因
- penalty_start_time: 处罚开始时间
- penalty_end_time: 处罚结束时间
- is_active: 是否有效
- status: 状态 (NORMAL/PENALTY/FROZEN)
- remark: 备注
- created_at: 创建时间
- updated_at: 更新时间
```

### bi_alert_action (预警处置记录表)
```sql
- id: 主键
- alert_log_id: 告警日志 ID
- action_type: 操作类型 (DEMOTE/FREEZE/REMOVE_PRODUCT)
- target_type: 目标类型 (MERCHANT/PRODUCT)
- target_id: 目标 ID
- action_reason: 操作原因
- demote_rate: 降权比例
- action_result: 操作结果 (PENDING/SUCCESS/FAILED)
- action_data: 操作数据 (JSON)
- executed_by: 执行人 ID
- executed_at: 执行时间
- confirmed_by: 确认人 ID
- confirmed_at: 确认时间
- confirm_remark: 确认备注
- is_undone: 是否已撤销
- undo_reason: 撤销原因
- undone_by: 撤销人 ID
- undone_at: 撤销时间
- status: 状态 (PENDING/EXECUTED/CONFIRMED/UNDONE)
- remark: 备注
- created_at: 创建时间
- updated_at: 更新时间
```

---

## 定时任务配置

### BiScheduledTasks.java
```java
@Scheduled(fixedRate = 300000)     // 每 5 分钟执行 BI 数据聚合
@Scheduled(cron = "0 0 1 * * ?")   // 每天凌晨 1 点生成日报
@Scheduled(cron = "0 0 2 * * 1")   // 每周一凌晨 2 点生成周报
```

### 服务内部定时任务
```java
// BiRealtimeServiceImpl
@Scheduled(fixedRate = 5000)       // 每 5 秒刷新实时数据

// BiRegionServiceImpl
@Scheduled(fixedRate = 600000)     // 每 10 分钟刷新地域数据

// BiAlertServiceImpl (增强)
@Scheduled(fixedRate = 10000)      // 每 10 秒检测实时预警
```

---

## 技术栈

- **Spring Boot**: 3.2.0
- **MyBatis-Plus**: 3.5.5
- **Redis**: 缓存实时数据 (5 秒 TTL)
- **@Scheduled**: 定时任务调度
- **@Transactional**: 事务管理
- **@Cacheable**: 缓存注解

---

## 错误处理

所有服务类都包含完善的错误处理:
- 参数验证
- 数据存在性检查
- 异常日志记录
- 事务回滚

---

## 日志记录

所有关键操作都有详细的日志记录:
- INFO 级别：正常操作流程
- DEBUG 级别：调试信息
- ERROR 级别：错误信息

---

## 性能优化

1. **Redis 缓存**
   - 实时数据缓存 5 秒
   - 地域数据缓存 10 分钟
   - 减少数据库查询

2. **定时任务**
   - 异步刷新数据
   - 避免阻塞主线程

3. **索引优化**
   - 常用查询字段建立索引
   - 复合索引优化联合查询

---

## 数据库迁移

**文件**: `migrations/V2026042603__create_bi_realtime_services.sql`

包含:
- 创建 `bi_merchant_weight` 表
- 创建 `bi_alert_action` 表
- 修改 `bi_alert_rule` 表 (添加自动处置字段)
- 插入默认数据
- 创建视图

---

## 使用示例

### 获取实时 GMV
```java
BigDecimal gmv = biRealtimeService.getRealtimeGMV();
```

### 获取实时订单
```java
Map<String, Object> orders = biRealtimeService.getRealtimeOrders();
```

### 地域异常检测
```java
Map<String, Object> anomalies = biRegionService.detectAnomalies();
```

### 执行预警处置
```java
BiAlertAction action = biAlertActionService.executeAction(
    alertId, 
    "DEMOTE", 
    "MERCHANT", 
    merchantId
);
```

### 商家降权
```java
merchantWeightService.demoteMerchant(
    merchantId, 
    BigDecimal.valueOf(20),  // 降权 20%
    "违规操作", 
    7  // 处罚 7 天
);
```

### 恢复商家权重
```java
merchantWeightService.restoreMerchant(merchantId);
```

---

## 注意事项

1. **Redis 依赖**: 实时数据服务依赖 Redis，确保 Redis 服务可用
2. **定时任务**: 确保 Spring Boot 启用了`@EnableScheduling`
3. **数据库连接**: 确保数据库连接池配置合理，支持高并发查询
4. **事务管理**: 所有数据修改操作都使用了`@Transactional`，确保数据一致性
5. **日志监控**: 建议配置日志监控，及时发现和处理异常

---

## 测试建议

1. **单元测试**: 为每个服务方法编写单元测试
2. **集成测试**: 测试定时任务和数据缓存
3. **性能测试**: 测试 Redis 缓存命中率和数据库查询性能
4. **压力测试**: 测试高并发场景下的系统稳定性

---

## 部署说明

1. 运行数据库迁移: `V2026042603__create_bi_realtime_services.sql`
2. 确保 Redis 服务运行
3. 确保定时任务已启用 (`@EnableScheduling`)
4. 启动 Spring Boot 应用
5. 验认定时任务正常执行 (查看日志)

---

## 总结

本次实现完成了 BI 实时数据后端的四大核心服务:
- ✅ 实时数据计算服务 (BiRealtimeService)
- ✅ 地域数据服务 (BiRegionService)
- ✅ 预警自动处置服务 (BiAlertActionService)
- ✅ 商家权重服务 (MerchantWeightService)

所有服务都遵循以下标准:
- ✅ 使用 Spring Boot 3.2.0
- ✅ 使用 MyBatis-Plus 3.5.5
- ✅ 使用 Redis 缓存
- ✅ 使用@Scheduled 定时任务
- ✅ 完善的错误处理
- ✅ 详细的日志记录
- ✅ 使用@Transactional 保证数据一致性
