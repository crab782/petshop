package com.petshop.service.impl.erp.finance;

import com.petshop.entity.erp.finance.FinanceReport;
import com.petshop.service.impl.erp.finance.FinanceReportServiceImpl;


import com.petshop.service.erp.finance.FinanceReportService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@Service
public class FinanceReportServiceImpl implements FinanceReportService {

    @Override
    public ApiResponse<FinanceReport> generateReport(Integer merchantId, String type, LocalDateTime startDate, LocalDateTime endDate) {
        return null;
    }

    @Override
    public ApiResponse<Map<String, Object>> getReportList(Integer merchantId, String type) {
        return Map.of();
    }
}
