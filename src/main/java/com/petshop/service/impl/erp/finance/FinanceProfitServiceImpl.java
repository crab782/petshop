package com.petshop.service.impl.erp.finance;

import org.springframework.stereotype.Service;
import java.util.Map;

@Service
public class FinanceProfitServiceImpl implements FinanceProfitService {

    @Override
    public ApiResponse<Map<String, Object>> getProfitData(Integer merchantId,
                                                    LocalDateTime startDate,
                                                    LocalDateTime endDate) {
        return Map.of();
    }

    @Override
    public ApiResponse<Map<String, Object>> analyzeProfitMargin(Integer merchantId,
                                                          LocalDateTime startDate,
                                                          LocalDateTime endDate) {
        return Map.of();
    }
}
