package com.petshop.service.impl.erp.inventory;

import org.springframework.stereotype.Service;
import java.util.Map;

@Service
public class InventoryCheckServiceImpl implements InventoryCheckService {

    @Override
    public ApiResponse<Integer> createCheckTask(Integer merchantId, String checkType, 
                                          String scope, String remark) {
        return null;
    }

    @Override
    public ApiResponse<String> executeCheck(Integer checkId, Integer actualCount, String remark) {
        return null;
    }

    @Override
    public ApiResponse<String> completeCheck(Integer checkId) {
        return null;
    }

    @Override
    public ApiResponse<String> cancelCheck(Integer checkId, String reason) {
        return null;
    }

    @Override
    public ApiResponse<Map<String, Object>> getCheckPage(Integer merchantId, String status,
                                                   LocalDateTime startDate, LocalDateTime endDate,
                                                   Integer pageNum, Integer pageSize) {
        return Map.of();
    }

    @Override
    public ApiResponse<InventoryCheck> getCheckDetail(Integer checkId) {
        return null;
    }

    @Override
    public ApiResponse<String> processInventoryDifference(Integer checkId) {
        return null;
    }
}
