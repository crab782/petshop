package com.petshop.service.bi;

/**
 * BI 聚合服务接口
 */
public interface BiAggregationService {
    
    void aggregateDailyStats();
    
    void aggregateDailyStats(java.time.LocalDate date);
    
    void aggregateMonthlyStats();
    
    void aggregateMonthlyStats(java.time.YearMonth month);
    
    void aggregateMerchantStats();
    
    void aggregateServiceStats();
    
    void aggregateProductStats();
    
    void clearDailyStats(java.time.LocalDate date);
    
    void clearMonthlyStats(java.time.YearMonth month);
}
