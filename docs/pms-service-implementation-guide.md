# PMS 系统 Service 层实现说明

## 已创建的 Service 接口列表

### 服务项目管控模块（7 个接口）
1. **PmsServiceAuditService** - 服务审核服务（已有实现）
2. **PmsServiceCategoryService** - 服务分类服务
3. **PmsServiceStandardService** - 服务标准服务
4. **PmsPriceGuideService** - 定价指导服务
5. **PmsServiceQualityMonitorService** - 服务质量监控服务
6. **PmsViolationRecordService** - 违规记录服务
7. **PmsImprovementSuggestionService** - 优化建议服务

### 预约全局管理模块（3 个接口）
8. **PmsAppointmentExceptionService** - 预约异常服务
9. **PmsResourceScheduleService** - 资源排班服务
10. **PmsAppointmentOverviewService** - 预约概览统计服务

### 运营项目管理模块（3 个接口）
11. **PmsOperationProjectService** - 运营项目服务
12. **PmsProjectTaskService** - 项目任务服务
13. **PmsProjectMetricsService** - 项目指标服务

### 服务质量管控模块（3 个接口）
14. **PmsServiceTrainingService** - 服务培训服务
15. **PmsTrainingRecordService** - 培训记录服务
16. **PmsQualityControlService** - 服务质量管控服务

## Service 实现类编写规范

### 标准模板

```java
package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.pms.[EntityName];
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.[MapperName];
import com.petshop.service.pms.[ServiceName];
import com.petshop.dto.pms.[RequestDTO];
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.List;

/**
 * [服务名称] 实现类
 */
@Slf4j
@Service
public class [ServiceImplName] implements [ServiceName] {

    @Resource
    private [MapperName] [mapperVariable];

    @Override
    public Page<[EntityName]> list[Entities](...) {
        Page<[EntityName]> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        
        LambdaQueryWrapper<[EntityName]> wrapper = new LambdaQueryWrapper<>();
        // 添加查询条件
        // wrapper.eq(..., ...);
        wrapper.orderByDesc([EntityName]::getCreatedAt);
        
        return [mapperVariable].selectPage(page, wrapper);
    }

    @Override
    public [EntityName] getById(Integer id) {
        [EntityName] entity = [mapperVariable].selectById(id);
        if (entity == null) {
            throw new ResourceNotFoundException("记录不存在");
        }
        return entity;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public [EntityName] create([RequestDTO] request) {
        [EntityName] entity = new [EntityName]();
        // 设置属性
        // entity.setXxx(request.getXxx());
        entity.setCreatedAt(LocalDateTime.now());
        
        [mapperVariable].insert(entity);
        log.info("创建 [实体] 成功，id: {}", entity.getId());
        return entity;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public [EntityName] update(Integer id, [RequestDTO] request) {
        [EntityName] entity = getById(id);
        // 更新属性
        // entity.setXxx(request.getXxx());
        entity.setUpdatedAt(LocalDateTime.now());
        
        [mapperVariable].updateById(entity);
        log.info("更新 [实体] 成功，id: {}", id);
        return entity;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id) {
        getById(id); // 验证存在性
        [mapperVariable].deleteById(id);
        log.info("删除 [实体] 成功，id: {}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchDelete(List<Integer> ids) {
        for (Integer id : ids) {
            try {
                delete(id);
            } catch (Exception e) {
                log.error("批量删除失败，id: {}, error: {}", id, e.getMessage());
            }
        }
        log.info("批量删除完成，总数：{}", ids.size());
    }
}
```

## 实现要点

### 1. 依赖注入
- 使用 `@Resource` 或 `@Autowired` 注入 Mapper
- 推荐使用 `@Resource`（按名称注入）

### 2. 事务管理
- 所有写操作（create/update/delete）必须添加 `@Transactional(rollbackFor = Exception.class)`
- 读操作不需要事务

### 3. 异常处理
- 记录不存在：`ResourceNotFoundException`
- 参数错误：`BadRequestException`
- 业务异常：`BusinessException`

### 4. 日志记录
- 使用 Lombok 的 `@Slf4j` 注解
- 关键操作必须记录日志：`log.info()`
- 异常记录：`log.error()`

### 5. 分页查询
- 使用 MyBatis-Plus 的 `Page` 对象
- 注意页码转换：`new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize())`

### 6. 条件查询
- 使用 `LambdaQueryWrapper` 构建类型安全的查询条件
- 动态添加条件：`if (param != null) { wrapper.eq(...); }`

### 7. 批量操作
- 批量操作需要捕获单个异常，确保其他记录能正常处理
- 记录成功和失败的数量

## 需要创建的实现类列表

### 服务项目管控模块
- PmsServiceCategoryServiceImpl
- PmsServiceStandardServiceImpl
- PmsPriceGuideServiceImpl
- PmsServiceQualityMonitorServiceImpl
- PmsViolationRecordServiceImpl
- PmsImprovementSuggestionServiceImpl

### 预约全局管理模块
- PmsAppointmentExceptionServiceImpl
- PmsResourceScheduleServiceImpl
- PmsAppointmentOverviewServiceImpl

### 运营项目管理模块
- PmsOperationProjectServiceImpl
- PmsProjectTaskServiceImpl
- PmsProjectMetricsServiceImpl

### 服务质量管控模块
- PmsServiceTrainingServiceImpl
- PmsTrainingRecordServiceImpl
- PmsQualityControlServiceImpl

## 实现优先级

### 高优先级（核心业务）
1. PmsServiceCategoryServiceImpl - 服务分类基础数据
2. PmsPriceGuideServiceImpl - 价格指导核心功能
3. PmsResourceScheduleServiceImpl - 资源排班关键功能
4. PmsAppointmentOverviewServiceImpl - 预约统计核心功能
5. PmsQualityControlServiceImpl - 服务质量核心功能

### 中优先级（重要业务）
6. PmsServiceStandardServiceImpl
7. PmsServiceQualityMonitorServiceImpl
8. PmsViolationRecordServiceImpl
9. PmsOperationProjectServiceImpl
10. PmsProjectTaskServiceImpl

### 低优先级（辅助功能）
11. PmsImprovementSuggestionServiceImpl
12. PmsAppointmentExceptionServiceImpl
13. PmsProjectMetricsServiceImpl
14. PmsServiceTrainingServiceImpl
15. PmsTrainingRecordServiceImpl

## 测试建议

每个 Service 实现类创建后，建议创建对应的单元测试：
- 测试 CRUD 基本操作
- 测试边界条件
- 测试异常场景
- 测试事务回滚

测试类命名：`[ServiceImplName]Test.java`
测试目录：`e:\g\petshop\src\test\java\com\petshop\service\pms\`

## 下一步操作

由于实现类代码量较大（预计每个类 200-400 行），建议：
1. 先实现高优先级的 5 个核心 Service
2. 验证功能正确性
3. 再实现其他 Service

如需我继续创建具体的实现类，请告知需要优先实现哪些 Service。
