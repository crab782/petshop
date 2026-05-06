package com.petshop.service.impl.erp.finance;

import com.petshop.entity.erp.finance.FinanceCost;
import com.petshop.service.impl.erp.finance.FinanceCostServiceImpl;


import com.petshop.service.erp.finance.FinanceCostService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class FinanceCostServiceImpl implements FinanceCostService {

    @Override
    public ApiResponse<FinanceCost> recordCost(FinanceCost cost) {
        return null;
    }

    @Override
    public ApiResponse<List<FinanceCost>> getCostList(Integer merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        return List.of();
    }

    @Override
    public ApiResponse<Map<String, Object>> analyzeCost(Integer merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        return Map.of();
    }
}
