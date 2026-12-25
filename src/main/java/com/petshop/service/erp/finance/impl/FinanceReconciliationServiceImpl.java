package com.petshop.service.erp.finance.impl;

import com.petshop.service.erp.finance.FinanceReconciliationService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.FinanceReconciliation;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class FinanceReconciliationServiceImpl extends ServiceImpl<BaseMapper<FinanceReconciliation>, FinanceReconciliation> implements FinanceReconciliationService {

    public FinanceReconciliationServiceImpl() { super(); }

    @Override
    public ApiResponse<FinanceReconciliation> createReconciliation(FinanceReconciliation reconciliation) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<List<FinanceReconciliation>> getReconciliationList(Integer merchantId,
                                                                    LocalDateTime startDate,
                                                                    LocalDateTime endDate) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<String> processDifference(Integer id, String remark) {
        return ApiResponse.success(null);
    }

}