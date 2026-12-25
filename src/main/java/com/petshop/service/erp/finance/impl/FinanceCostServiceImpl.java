package com.petshop.service.erp.finance.impl;

import com.petshop.service.erp.finance.FinanceCostService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.FinanceCost;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class FinanceCostServiceImpl extends ServiceImpl<BaseMapper<FinanceCost>, FinanceCost> implements FinanceCostService {

    public FinanceCostServiceImpl() { super(); }

    @Override
    public ApiResponse<FinanceCost> recordCost(FinanceCost cost) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<List<FinanceCost>> getCostList(Integer merchantId,
                                                LocalDateTime startDate,
                                                LocalDateTime endDate) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Map<String, Object>> analyzeCost(Integer merchantId,
                                                  LocalDateTime startDate,
                                                  LocalDateTime endDate) {
        return ApiResponse.success(null);
    }

}