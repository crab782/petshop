package com.petshop.service.impl.erp.finance;

import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class FinanceCostServiceImpl implements FinanceCostService {

    @Override
    public ApiResponse<FinanceCost> recordCost(FinanceCost cost) {
        return null;
    }

    @Override
    public ApiResponse<List<FinanceCost>> getCostList(Integer merchantId,
                                                LocalDateTime startDate,
                                                LocalDateTime endDate) {
        return List.of();
    }

    @Override
    public ApiResponse<Map<String, Object>> analyzeCost(Integer merchantId,
                                                  LocalDateTime startDate,
                                                  LocalDateTime endDate) {
        return Map.of();
    }
}
