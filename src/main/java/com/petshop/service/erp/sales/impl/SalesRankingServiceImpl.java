package com.petshop.service.erp.sales.impl;

import com.petshop.service.erp.sales.SalesRankingService;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.sales.SalesRanking;
import com.baomidou.mybatisplus.extension.service.IService;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class SalesRankingServiceImpl extends ServiceImpl<BaseMapper<SalesRanking>, SalesRanking> implements SalesRankingService {

    public SalesRankingServiceImpl() { super(); }

    @Override
    public ApiResponse<List<SalesRanking>> getProductSalesRanking(Integer merchantId,
                                                            LocalDateTime startDate,
                                                            LocalDateTime endDate,
                                                            Integer limit) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<List<SalesRanking>> getCategorySalesRanking(Integer merchantId,
                                                             LocalDateTime startDate,
                                                             LocalDateTime endDate,
                                                             Integer limit) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<List<SalesRanking>> getMerchantSalesRanking(LocalDateTime startDate,
                                                             LocalDateTime endDate,
                                                             Integer limit) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<List<SalesRanking>> getRevenueRanking(Integer merchantId,
                                                       LocalDateTime startDate,
                                                       LocalDateTime endDate,
                                                       Integer limit) {
        return ApiResponse.success(null);
    }

}