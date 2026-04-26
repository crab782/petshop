package com.petshop.service.category;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.category.CategoryOperationLogDTO;
import com.petshop.dto.category.CategoryOperationLogQueryRequest;
import com.petshop.entity.category.CategoryOperationLog;

import java.util.List;
import java.util.Map;

public interface CategoryOperationLogService {

    Page<CategoryOperationLog> queryLogs(CategoryOperationLogQueryRequest request);

    CategoryOperationLogDTO getLogDetail(Integer id);

    List<CategoryOperationLog> exportLogs(CategoryOperationLogQueryRequest request);

    CategoryOperationLog logOperation(Integer operatorId, String operatorType, 
                                       String operationType, String targetType, 
                                       Integer targetId, Map<String, Object> detail, 
                                       String ipAddress);

    List<CategoryOperationLog> getByTargetId(String targetType, Integer targetId);

    List<CategoryOperationLog> getByOperatorId(String operatorType, Integer operatorId);

    long countLogs();
}
