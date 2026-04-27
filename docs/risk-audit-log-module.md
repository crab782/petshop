# 风控日志和审计模块使用说明

## 模块概述

风控日志和审计模块（Risk Audit Log）用于记录平台所有风控相关操作的审计日志，支持多维度查询、统计分析、Excel 导出和自动清理过期日志。

## 数据库表结构

### risk_audit_log 表

```sql
CREATE TABLE `risk_audit_log` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `content_type` VARCHAR(50) NOT NULL COMMENT '内容类型',
  `content_id` INT NOT NULL COMMENT '内容 ID',
  `action` ENUM('submit', 'approve', 'reject', 'ignore', 'escalate', 'revert') NOT NULL COMMENT '操作类型',
  `operator_id` INT DEFAULT NULL COMMENT '操作人 ID',
  `operator_type` ENUM('user', 'merchant', 'admin', 'system') NOT NULL DEFAULT 'system' COMMENT '操作人类型',
  `reason` VARCHAR(500) DEFAULT NULL COMMENT '操作原因',
  `details` JSON DEFAULT NULL COMMENT '操作详情（JSON）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_content_type` (`content_type`),
  INDEX `idx_content_id` (`content_id`),
  INDEX `idx_action` (`action`),
  INDEX `idx_operator_id` (`operator_id`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='内容审核日志表';
```

## 核心功能

### 1. 自动日志记录（AOP 切面）

使用 `@RiskAuditLog` 注解自动记录操作日志：

```java
import com.petshop.annotation.RiskAuditLog;

@RestController
@RequestMapping("/api/content/audit")
public class ContentAuditController {
    
    @PostMapping("/approve")
    @RiskAuditLog(
        contentType = "review",
        contentIdParam = "reviewId",
        action = "approve",
        reason = "审核通过",
        recordDetails = true
    )
    public ApiResponse<Void> approveReview(@RequestParam Integer reviewId) {
        // 审核逻辑
        return ApiResponse.success("审核通过");
    }
}
```

**注解参数说明：**
- `contentType`: 内容类型（如：review, product, service, merchant 等）
- `contentIdParam`: 内容 ID 参数名（从方法参数中提取）
- `action`: 操作类型（submit/approve/reject/ignore/escalate/revert）
- `reason`: 操作原因
- `recordDetails`: 是否记录请求参数详情（默认 true）

### 2. 日志查询 API

#### 2.1 根据 ID 查询

```http
GET /api/risk/audit-logs/{id}
```

#### 2.2 多条件查询

```http
GET /api/risk/audit-logs?contentType=review&operatorId=1&page=0&size=10
GET /api/risk/audit-logs?contentId=123&startTime=2024-01-01T00:00:00&endTime=2024-12-31T23:59:59
GET /api/risk/audit-logs?action=approve&page=0&size=20
```

**查询参数：**
- `contentType`: 内容类型
- `contentId`: 内容 ID
- `operatorId`: 操作人 ID
- `operatorType`: 操作人类型（user/merchant/admin/system）
- `action`: 操作类型
- `startTime`: 开始时间（ISO 8601 格式）
- `endTime`: 结束时间（ISO 8601 格式）
- `page`: 页码（默认 0）
- `size`: 每页条数（默认 10）

#### 2.3 统计信息

```http
# 基础统计
GET /api/risk/audit-logs/stats?action=approve&startTime=2024-01-01T00:00:00&endTime=2024-12-31T23:59:59

# 仪表板统计
GET /api/risk/audit-logs/dashboard?startTime=2024-01-01T00:00:00&endTime=2024-12-31T23:59:59

# 操作类型统计
GET /api/risk/audit-logs/stats/action?startTime=2024-01-01T00:00:00&endTime=2024-12-31T23:59:59

# 内容类型统计
GET /api/risk/audit-logs/stats/content-type?startTime=2024-01-01T00:00:00&endTime=2024-12-31T23:59:59

# 操作人类型统计
GET /api/risk/audit-logs/stats/operator-type?startTime=2024-01-01T00:00:00&endTime=2024-12-31T23:59:59
```

### 3. Excel 导出功能

```http
GET /api/risk/audit-logs/export?startTime=2024-01-01T00:00:00&endTime=2024-12-31T23:59:59
```

**响应：**
- Content-Type: application/octet-stream
- Content-Disposition: attachment; filename="风控审计日志_20240101_20241231.xlsx"

### 4. 清理过期日志

#### 4.1 手动清理

```http
DELETE /api/risk/audit-logs/expired?days=730
```

**参数：**
- `days`: 保留天数（默认 730 天，即 2 年）

#### 4.2 自动清理

定时任务每天凌晨 2 点自动执行清理：

```java
@Scheduled(cron = "0 0 2 * * ?")
public void cleanExpiredAuditLogs() {
    LocalDateTime expiryDate = LocalDateTime.now().minusYears(2);
    riskAuditLogService.deleteExpiredLogs(expiryDate);
}
```

## 使用示例

### 示例 1：内容审核日志记录

```java
import com.petshop.annotation.RiskAuditLog;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/content/reviews")
public class ReviewAuditController {
    
    @Autowired
    private ReviewService reviewService;
    
    @PostMapping("/{id}/approve")
    @RiskAuditLog(
        contentType = "review",
        contentIdParam = "id",
        action = "approve",
        reason = "管理员审核通过",
        recordDetails = true
    )
    public ApiResponse<Void> approveReview(
            @PathVariable Integer id,
            @RequestParam(required = false) String reason) {
        reviewService.approveReview(id);
        return ApiResponse.success("审核通过");
    }
    
    @PostMapping("/{id}/reject")
    @RiskAuditLog(
        contentType = "review",
        contentIdParam = "id",
        action = "reject",
        reason = "审核拒绝",
        recordDetails = true
    )
    public ApiResponse<Void> rejectReview(
            @PathVariable Integer id,
            @RequestParam String reason) {
        reviewService.rejectReview(id, reason);
        return ApiResponse.success("审核拒绝");
    }
}
```

### 示例 2：商家审核日志记录

```java
@RestController
@RequestMapping("/api/admin/merchants")
public class MerchantAuditController {
    
    @Autowired
    private MerchantService merchantService;
    
    @PostMapping("/{id}/approve")
    @RiskAuditLog(
        contentType = "merchant",
        contentIdParam = "id",
        action = "approve",
        reason = "商家入驻审核通过",
        recordDetails = true
    )
    public ApiResponse<Void> approveMerchant(@PathVariable Integer id) {
        merchantService.approveMerchant(id);
        return ApiResponse.success("审核通过");
    }
    
    @PostMapping("/{id}/reject")
    @RiskAuditLog(
        contentType = "merchant",
        contentIdParam = "id",
        action = "reject",
        reason = "商家入驻审核拒绝",
        recordDetails = true
    )
    public ApiResponse<Void> rejectMerchant(
            @PathVariable Integer id,
            @RequestParam String reason) {
        merchantService.rejectMerchant(id, reason);
        return ApiResponse.success("审核拒绝");
    }
}
```

### 示例 3：手动记录日志

```java
@Service
public class ContentAuditServiceImpl implements ContentAuditService {
    
    @Autowired
    private RiskAuditLogService riskAuditLogService;
    
    public void auditContent(Integer contentId, String contentType, String action) {
        RiskAuditLog log = new RiskAuditLog();
        log.setContentType(contentType);
        log.setContentId(contentId);
        log.setAction(action);
        log.setOperatorId(1); // 当前操作人 ID
        log.setOperatorType("admin");
        log.setReason("系统自动审核");
        log.setCreatedAt(LocalDateTime.now());
        
        riskAuditLogService.logAudit(log);
    }
}
```

## 前端调用示例

### Vue 3 调用示例

```typescript
// src/api/risk/audit-log.ts
import request from '@/utils/request'

export function getAuditLogs(params: any) {
  return request({
    url: '/api/risk/audit-logs',
    method: 'get',
    params
  })
}

export function getAuditDashboard(params: any) {
  return request({
    url: '/api/risk/audit-logs/dashboard',
    method: 'get',
    params
  })
}

export function exportAuditLogs(params: any) {
  return request({
    url: '/api/risk/audit-logs/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

export function deleteExpiredLogs(days: number = 730) {
  return request({
    url: '/api/risk/audit-logs/expired',
    method: 'delete',
    params: { days }
  })
}
```

### 组件使用示例

```vue
<template>
  <div class="audit-log-container">
    <el-table :data="logs" style="width: 100%">
      <el-table-column prop="contentType" label="内容类型" />
      <el-table-column prop="contentId" label="内容 ID" />
      <el-table-column prop="action" label="操作类型">
        <template #default="{ row }">
          <el-tag :type="getActionTagType(row.action)">{{ row.action }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="operatorType" label="操作人类型" />
      <el-table-column prop="createdAt" label="操作时间" />
    </el-table>
    
    <el-pagination
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :total="total"
      @current-change="handlePageChange"
    />
    
    <el-button @click="handleExport">导出 Excel</el-button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getAuditLogs, exportAuditLogs } from '@/api/risk/audit-log'

const logs = ref([])
const currentPage = ref(0)
const pageSize = ref(10)
const total = ref(0)

const fetchLogs = async () => {
  const { data } = await getAuditLogs({
    page: currentPage.value,
    size: pageSize.value
  })
  logs.value = data.records
  total.value = data.total
}

const handleExport = async () => {
  const blob = await exportAuditLogs({
    startTime: '2024-01-01T00:00:00',
    endTime: '2024-12-31T23:59:59'
  })
  
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = '风控审计日志.xlsx'
  link.click()
  window.URL.revokeObjectURL(url)
}

onMounted(() => {
  fetchLogs()
})
</script>
```

## 注意事项

1. **日志保存期限**：默认保存 2 年（730 天），通过定时任务自动清理
2. **性能考虑**：建议定期导出历史日志并归档
3. **权限控制**：日志查询和导出接口需要管理员权限
4. **敏感信息**：details 字段存储 JSON 格式的详细信息，注意不要记录敏感数据
5. **索引优化**：已为常用查询字段创建索引，确保查询性能

## 文件清单

```
src/main/java/com/petshop/
├── entity/
│   └── RiskAuditLog.java              # 实体类
├── mapper/
│   └── RiskAuditLogMapper.java        # Mapper 接口
├── dto/
│   └── RiskAuditLogDTO.java           # 数据传输对象
├── service/
│   ├── RiskAuditLogService.java       # 服务接口
│   └── impl/
│       └── RiskAuditLogServiceImpl.java  # 服务实现
├── controller/api/
│   └── RiskAuditLogController.java    # API 控制器
├── aspect/
│   └── RiskAuditLogAspect.java        # AOP 切面
└── annotation/
    └── RiskAuditLog.java              # 日志注解

src/main/resources/
└── mapper/
    └── RiskAuditLogMapper.xml         # MyBatis 映射文件
```

## API 接口汇总

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 获取日志详情 | GET | /api/risk/audit-logs/{id} | 根据 ID 获取日志 |
| 查询日志列表 | GET | /api/risk/audit-logs | 多条件查询日志 |
| 获取统计信息 | GET | /api/risk/audit-logs/stats | 基础统计 |
| 获取仪表板数据 | GET | /api/risk/audit-logs/dashboard | 仪表板统计 |
| 操作类型统计 | GET | /api/risk/audit-logs/stats/action | 按操作类型统计 |
| 内容类型统计 | GET | /api/risk/audit-logs/stats/content-type | 按内容类型统计 |
| 操作人类型统计 | GET | /api/risk/audit-logs/stats/operator-type | 按操作人类型统计 |
| 导出 Excel | GET | /api/risk/audit-logs/export | 导出日志为 Excel |
| 创建日志 | POST | /api/risk/audit-logs | 手动创建日志 |
| 清理过期日志 | DELETE | /api/risk/audit-logs/expired | 清理过期日志 |

## 总结

风控日志和审计模块提供了完整的操作日志记录、查询、统计和导出功能，通过 AOP 切面实现了自动化的日志记录，大大降低了业务代码的侵入性。定时任务确保了日志不会无限增长，保持了数据库的性能。
