package com.petshop.service.impl.erp.sales;

import com.petshop.entity.erp.sales.SalesRanking;
import com.petshop.service.impl.erp.sales.SalesRankingServiceImpl;


import com.petshop.service.erp.sales.SalesRankingService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class SalesRankingServiceImpl implements SalesRankingService {

    @Override
    public ApiResponse<List<SalesRanking>> getProductSalesRanking(Integer merchantId, LocalDateTime startDate, LocalDateTime endDate, Integer limit) {
        return List.of();
    }

    @Override
    public ApiResponse<List<SalesRanking>> getCategorySalesRanking(Integer merchantId, LocalDateTime startDate, LocalDateTime endDate, Integer limit) {
        return List.of();
    }

    @Override
    public ApiResponse<List<SalesRanking>> getMerchantSalesRanking(LocalDateTime startDate, LocalDateTime endDate, Integer limit) {
        return List.of();
    }

    @Override
    public ApiResponse<List<SalesRanking>> getRevenueRanking(Integer merchantId, LocalDateTime startDate, LocalDateTime endDate, Integer limit) {
        return List.of();
    }
}
