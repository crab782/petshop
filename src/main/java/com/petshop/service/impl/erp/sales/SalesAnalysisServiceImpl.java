package com.petshop.service.impl.erp.sales;

import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class SalesAnalysisServiceImpl implements SalesAnalysisService {

    @Override
    public ApiResponse<Map<String, Object>> getSalesTrendAnalysis(Integer merchantId,
                                                            LocalDateTime startDate,
                                                            LocalDateTime endDate,
                                                            String dimension) {
        return Map.of();
    }

    @Override
    public ApiResponse<Map<String, Object>> getCategorySalesAnalysis(Integer merchantId,
                                                               LocalDateTime startDate,
                                                               LocalDateTime endDate) {
        return Map.of();
    }

    @Override
    public ApiResponse<Map<String, Object>> getChannelSalesAnalysis(Integer merchantId,
                                                              LocalDateTime startDate,
                                                              LocalDateTime endDate) {
        return Map.of();
    }

    @Override
    public ApiResponse<List<Map<String, Object>>> detectSalesAnomalies(Integer merchantId,
                                                                  LocalDateTime startDate,
                                                                  LocalDateTime endDate) {
        return List.of();
    }
}
