package com.petshop.service.erp.sales.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.sales.SalesRanking;
import com.petshop.mapper.erp.sales.SalesRankingMapper;
import com.petshop.service.erp.sales.SalesRankingService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * 销量排行 Service 实现类
 */
@Service
public class SalesRankingServiceImpl extends ServiceImpl<SalesRankingMapper, SalesRanking> implements SalesRankingService {

    @Override
    public ApiResponse<List<SalesRanking>> getProductSalesRanking(Integer merchantId,
                                                                   LocalDateTime startDate,
                                                                   LocalDateTime endDate,
                                                                   Integer limit) {
        if (limit == null || limit < 1) limit = 10;
        List<SalesRanking> rankings = new ArrayList<>();
        return ApiResponse.success(rankings);
    }

    @Override
    public ApiResponse<List<SalesRanking>> getCategorySalesRanking(Integer merchantId,
                                                                    LocalDateTime startDate,
                                                                    LocalDateTime endDate,
                                                                    Integer limit) {
        if (limit == null || limit < 1) limit = 10;
        List<SalesRanking> rankings = new ArrayList<>();
        return ApiResponse.success(rankings);
    }

    @Override
    public ApiResponse<List<SalesRanking>> getMerchantSalesRanking(LocalDateTime startDate,
                                                                    LocalDateTime endDate,
                                                                    Integer limit) {
        if (limit == null || limit < 1) limit = 10;
        List<SalesRanking> rankings = new ArrayList<>();
        return ApiResponse.success(rankings);
    }

    @Override
    public ApiResponse<List<SalesRanking>> getRevenueRanking(Integer merchantId,
                                                              LocalDateTime startDate,
                                                              LocalDateTime endDate,
                                                              Integer limit) {
        if (limit == null || limit < 1) limit = 10;
        List<SalesRanking> rankings = new ArrayList<>();
        return ApiResponse.success(rankings);
    }
}
