package com.petshop.service.impl.erp.finance;

import com.petshop.service.impl.erp.finance.FinanceProfitServiceImpl;


import com.petshop.service.erp.finance.FinanceProfitService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@Service
public class FinanceProfitServiceImpl implements FinanceProfitService {

    @Override
    public ApiResponse<Map<String, Object>> getProfitData(Integer merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        return Map.of();
    }

    @Override
    public ApiResponse<Map<String, Object>> analyzeProfitMargin(Integer merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        return Map.of();
    }
}
