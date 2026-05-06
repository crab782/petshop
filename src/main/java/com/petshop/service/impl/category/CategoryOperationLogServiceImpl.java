package com.petshop.service.impl.category;

import com.petshop.entity.category.CategoryOperationLog;
import com.petshop.service.impl.category.CategoryOperationLogServiceImpl;


import com.petshop.dto.category.CategoryOperationLogDTO;
import com.petshop.dto.category.CategoryOperationLogQueryRequest;
import com.petshop.service.category.CategoryOperationLogService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;
import java.util.Map;

@Service
public class CategoryOperationLogServiceImpl implements CategoryOperationLogService {

    @Override
    public Page<CategoryOperationLog> queryLogs(CategoryOperationLogQueryRequest request) {
        return new Page<>();
    }

    @Override
    public CategoryOperationLogDTO getLogDetail(Integer id) {
        return null;
    }

    @Override
    public List<CategoryOperationLog> exportLogs(CategoryOperationLogQueryRequest request) {
        return List.of();
    }

    @Override
    public CategoryOperationLog logOperation(Integer operatorId, String operatorType, String operationType, String targetType, Integer targetId, Map<String, Object> detail, String ipAddress) {
        return null;
    }

    @Override
    public List<CategoryOperationLog> getByTargetId(String targetType, Integer targetId) {
        return List.of();
    }

    @Override
    public List<CategoryOperationLog> getByOperatorId(String operatorType, Integer operatorId) {
        return List.of();
    }

    @Override
    public long countLogs() {
        return 0;
    }
}
