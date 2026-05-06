package com.petshop.service.impl.erp.sales;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SalesRankingServiceImpl implements SalesRankingService {

    @Override
    public ApiResponse<List<SalesRanking>> getProductSalesRanking(Integer merchantId,
                                                            LocalDateTime startDate,
                                                            LocalDateTime endDate,
                                                            Integer limit) {
        return List.of();
    }

    @Override
    public ApiResponse<List<SalesRanking>> getCategorySalesRanking(Integer merchantId,
                                                             LocalDateTime startDate,
                                                             LocalDateTime endDate,
                                                             Integer limit) {
        return List.of();
    }

    @Override
    public ApiResponse<List<SalesRanking>> getMerchantSalesRanking(LocalDateTime startDate,
                                                             LocalDateTime endDate,
                                                             Integer limit) {
        return List.of();
    }

    @Override
    public ApiResponse<List<SalesRanking>> getRevenueRanking(Integer merchantId,
                                                       LocalDateTime startDate,
                                                       LocalDateTime endDate,
                                                       Integer limit) {
        return List.of();
    }
}
