package com.petshop.service.erp.finance.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.*;
import com.petshop.mapper.erp.finance.*;
import com.petshop.service.erp.finance.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

/**
 * 财务管理 Service 综合实现类
 */
@Service
public class FinanceReconciliationServiceImpl extends ServiceImpl<FinanceReconciliationMapper, FinanceReconciliation> implements FinanceReconciliationService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<FinanceReconciliation> createReconciliation(FinanceReconciliation reconciliation) {
        if (reconciliation == null) {
            return ApiResponse.error(400, "对账信息不能为空");
        }
        reconciliation.setCreatedAt(LocalDateTime.now());
        this.save(reconciliation);
        return ApiResponse.success(reconciliation);
    }

    @Override
    public ApiResponse<List<FinanceReconciliation>> getReconciliationList(Integer merchantId,
                                                                           LocalDateTime startDate,
                                                                           LocalDateTime endDate) {
        LambdaQueryWrapper<FinanceReconciliation> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(FinanceReconciliation::getMerchantId, merchantId);
        }
        if (startDate != null && endDate != null) {
            wrapper.between(FinanceReconciliation::getReconciliationDate, startDate, endDate);
        }
        wrapper.orderByDesc(FinanceReconciliation::getCreatedAt);
        List<FinanceReconciliation> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> processDifference(Integer id, String remark) {
        FinanceReconciliation reconciliation = this.getById(id);
        if (reconciliation == null) {
            return ApiResponse.error(404, "对账记录不存在");
        }
        reconciliation.setDifferenceRemark(remark);
        reconciliation.setStatus("processed");
        reconciliation.setProcessedTime(LocalDateTime.now());
        this.updateById(reconciliation);
        return ApiResponse.success("差异处理成功");
    }
}
