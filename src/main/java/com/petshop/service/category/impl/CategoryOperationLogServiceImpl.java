package com.petshop.service.category.impl;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.category.CategoryOperationLogDTO;
import com.petshop.dto.category.CategoryOperationLogQueryRequest;
import com.petshop.entity.category.CategoryOperationLog;
import com.petshop.entity.category.ProductCategory;
import com.petshop.entity.category.ServiceCategory;
import com.petshop.entity.category.ServiceTemplate;
import com.petshop.mapper.category.CategoryOperationLogMapper;
import com.petshop.mapper.category.ProductCategoryMapper;
import com.petshop.mapper.category.ServiceCategoryMapper;
import com.petshop.mapper.category.ServiceTemplateMapper;
import com.petshop.service.category.CategoryOperationLogService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
public class CategoryOperationLogServiceImpl implements CategoryOperationLogService {

    @Autowired
    private CategoryOperationLogMapper categoryOperationLogMapper;

    @Autowired
    private ServiceCategoryMapper serviceCategoryMapper;

    @Autowired
    private ProductCategoryMapper productCategoryMapper;

    @Autowired
    private ServiceTemplateMapper serviceTemplateMapper;

    @Override
    public Page<CategoryOperationLog> queryLogs(CategoryOperationLogQueryRequest request) {
        Page<CategoryOperationLog> page = new Page<>(request.getPage() + 1, request.getPageSize());
        
        LambdaQueryWrapper<CategoryOperationLog> wrapper = buildQueryWrapper(request);
        
        return categoryOperationLogMapper.selectPage(page, wrapper);
    }

    @Override
    public CategoryOperationLogDTO getLogDetail(Integer id) {
        CategoryOperationLog operationLog = categoryOperationLogMapper.selectById(id);
        if (operationLog == null) {
            return null;
        }
        
        CategoryOperationLogDTO dto = new CategoryOperationLogDTO();
        BeanUtils.copyProperties(operationLog, dto);
        
        enrichLogDTO(dto);
        
        return dto;
    }

    @Override
    public List<CategoryOperationLog> exportLogs(CategoryOperationLogQueryRequest request) {
        LambdaQueryWrapper<CategoryOperationLog> wrapper = buildQueryWrapper(request);
        wrapper.orderByDesc(CategoryOperationLog::getCreatedAt);
        
        return categoryOperationLogMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public CategoryOperationLog logOperation(Integer operatorId, String operatorType,
                                              String operationType, String targetType,
                                              Integer targetId, Map<String, Object> detail,
                                              String ipAddress) {
        CategoryOperationLog operationLog = new CategoryOperationLog();
        operationLog.setOperatorId(operatorId);
        operationLog.setOperatorType(operatorType);
        operationLog.setOperationType(operationType);
        operationLog.setTargetType(targetType);
        operationLog.setTargetId(targetId);
        operationLog.setOperationDetail(detail);
        operationLog.setIpAddress(ipAddress);
        
        categoryOperationLogMapper.insert(operationLog);
        
        log.info("类目操作日志记录：operatorId={}, operatorType={}, operationType={}, targetType={}, targetId={}", 
                operatorId, operatorType, operationType, targetType, targetId);
        
        return operationLog;
    }

    @Override
    public List<CategoryOperationLog> getByTargetId(String targetType, Integer targetId) {
        LambdaQueryWrapper<CategoryOperationLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CategoryOperationLog::getTargetType, targetType)
               .eq(CategoryOperationLog::getTargetId, targetId)
               .orderByDesc(CategoryOperationLog::getCreatedAt);
        
        return categoryOperationLogMapper.selectList(wrapper);
    }

    @Override
    public List<CategoryOperationLog> getByOperatorId(String operatorType, Integer operatorId) {
        LambdaQueryWrapper<CategoryOperationLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CategoryOperationLog::getOperatorType, operatorType)
               .eq(CategoryOperationLog::getOperatorId, operatorId)
               .orderByDesc(CategoryOperationLog::getCreatedAt);
        
        return categoryOperationLogMapper.selectList(wrapper);
    }

    @Override
    public long countLogs() {
        return categoryOperationLogMapper.selectCount(null);
    }

    private LambdaQueryWrapper<CategoryOperationLog> buildQueryWrapper(CategoryOperationLogQueryRequest request) {
        LambdaQueryWrapper<CategoryOperationLog> wrapper = new LambdaQueryWrapper<>();
        
        if (request.getOperatorId() != null) {
            wrapper.eq(CategoryOperationLog::getOperatorId, request.getOperatorId());
        }
        
        if (StrUtil.isNotBlank(request.getOperatorType())) {
            wrapper.eq(CategoryOperationLog::getOperatorType, request.getOperatorType());
        }
        
        if (StrUtil.isNotBlank(request.getOperationType())) {
            wrapper.eq(CategoryOperationLog::getOperationType, request.getOperationType());
        }
        
        if (StrUtil.isNotBlank(request.getTargetType())) {
            wrapper.eq(CategoryOperationLog::getTargetType, request.getTargetType());
        }
        
        if (request.getTargetId() != null) {
            wrapper.eq(CategoryOperationLog::getTargetId, request.getTargetId());
        }
        
        if (StrUtil.isNotBlank(request.getStartDate())) {
            LocalDateTime startDateTime = LocalDate.parse(request.getStartDate()).atStartOfDay();
            wrapper.ge(CategoryOperationLog::getCreatedAt, startDateTime);
        }
        
        if (StrUtil.isNotBlank(request.getEndDate())) {
            LocalDateTime endDateTime = LocalDate.parse(request.getEndDate()).atTime(LocalTime.MAX);
            wrapper.le(CategoryOperationLog::getCreatedAt, endDateTime);
        }
        
        if (StrUtil.isNotBlank(request.getKeyword())) {
            wrapper.and(w -> w.like(CategoryOperationLog::getOperationType, request.getKeyword())
                              .or().like(CategoryOperationLog::getTargetType, request.getKeyword()));
        }
        
        return wrapper;
    }

    private void enrichLogDTO(CategoryOperationLogDTO dto) {
        try {
            if ("service_category".equals(dto.getTargetType()) && dto.getTargetId() != null) {
                ServiceCategory category = serviceCategoryMapper.selectById(dto.getTargetId());
                if (category != null) {
                    dto.setTargetName(category.getName());
                }
            } else if ("product_category".equals(dto.getTargetType()) && dto.getTargetId() != null) {
                ProductCategory category = productCategoryMapper.selectById(dto.getTargetId());
                if (category != null) {
                    dto.setTargetName(category.getName());
                }
            } else if ("template".equals(dto.getTargetType()) && dto.getTargetId() != null) {
                ServiceTemplate template = serviceTemplateMapper.selectById(dto.getTargetId());
                if (template != null) {
                    dto.setTargetName(template.getTemplateName());
                }
            }
        } catch (Exception e) {
            log.warn(" enrichLogDTO 失败：{}", e.getMessage());
        }
    }
}
