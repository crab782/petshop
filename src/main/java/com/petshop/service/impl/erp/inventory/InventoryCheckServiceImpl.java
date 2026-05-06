package com.petshop.service.impl.erp.inventory;

import com.petshop.entity.erp.inventory.InventoryCheck;
import com.petshop.service.impl.erp.inventory.InventoryCheckServiceImpl;


import com.petshop.service.erp.inventory.InventoryCheckService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@Service
public class InventoryCheckServiceImpl implements InventoryCheckService {

    @Override
    public ApiResponse<Integer> createCheckTask(Integer merchantId, String checkType, String scope, String remark) {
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
    public ApiResponse<Map<String, Object>> getCheckPage(Integer merchantId, String status, LocalDateTime startDate, LocalDateTime endDate, Integer pageNum, Integer pageSize) {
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
