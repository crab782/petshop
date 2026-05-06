package com.petshop.service.impl.erp.finance;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class FinanceReconciliationServiceImpl implements FinanceReconciliationService {

    @Override
    public ApiResponse<FinanceReconciliation> createReconciliation(FinanceReconciliation reconciliation) {
        return null;
    }

    @Override
    public ApiResponse<List<FinanceReconciliation>> getReconciliationList(Integer merchantId,
                                                                    LocalDateTime startDate,
                                                                    LocalDateTime endDate) {
        return List.of();
    }

    @Override
    public ApiResponse<String> processDifference(Integer id, String remark) {
        return null;
    }
}
