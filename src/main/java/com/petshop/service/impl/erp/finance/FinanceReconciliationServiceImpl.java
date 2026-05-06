package com.petshop.service.impl.erp.finance;

import com.petshop.entity.erp.finance.FinanceReconciliation;
import com.petshop.service.impl.erp.finance.FinanceReconciliationServiceImpl;


import com.petshop.service.erp.finance.FinanceReconciliationService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class FinanceReconciliationServiceImpl implements FinanceReconciliationService {

    @Override
    public ApiResponse<FinanceReconciliation> createReconciliation(FinanceReconciliation reconciliation) {
        return null;
    }

    @Override
    public ApiResponse<List<FinanceReconciliation>> getReconciliationList(Integer merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        return List.of();
    }

    @Override
    public ApiResponse<String> processDifference(Integer id, String remark) {
        return null;
    }
}
