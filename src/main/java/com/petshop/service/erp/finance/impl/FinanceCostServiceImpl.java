package com.petshop.service.erp.finance.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.FinanceCost;
import com.petshop.mapper.erp.finance.FinanceCostMapper;
import com.petshop.service.erp.finance.FinanceCostService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 成本核算 Service 实现类
 */
@Service
public class FinanceCostServiceImpl extends ServiceImpl<FinanceCostMapper, FinanceCost> implements FinanceCostService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<FinanceCost> recordCost(FinanceCost cost) {
        if (cost == null) {
            return ApiResponse.error(400, "成本信息不能为空");
        }
        cost.setCreatedAt(LocalDateTime.now());
        this.save(cost);
        return ApiResponse.success(cost);
    }

    @Override
    public ApiResponse<List<FinanceCost>> getCostList(Integer merchantId,
                                                       LocalDateTime startDate,
                                                       LocalDateTime endDate) {
        LambdaQueryWrapper<FinanceCost> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(FinanceCost::getMerchantId, merchantId);
        }
        if (startDate != null && endDate != null) {
            wrapper.between(FinanceCost::getCostDate, startDate, endDate);
        }
        wrapper.orderByDesc(FinanceCost::getCreatedAt);
        List<FinanceCost> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<Map<String, Object>> analyzeCost(Integer merchantId,
                                                         LocalDateTime startDate,
                                                         LocalDateTime endDate) {
        Map<String, Object> analysis = new HashMap<>();
        analysis.put("totalCost", 0.0);
        analysis.put("byCategory", new HashMap<>());
        analysis.put("message", "成本分析功能待实现");
        return ApiResponse.success(analysis);
    }
}
